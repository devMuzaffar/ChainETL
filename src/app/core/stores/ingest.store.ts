/*
   Ingest Store

   Manages ChainETL's client-side ingestion queue using Angular signals,
   running a 9-stage pipeline with real Web Crypto SHA-256 dual-hash dedupe
   for uploaded files and simulated connector pulls for demos.
*/

import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/auth/auth.service';
import {
  DemoJobOptions,
  IngestJob,
  IngestSource,
  IngestStage,
  StageStep,
} from '@app/core/models/ingest.models';
import { AuditLogService } from '@app/core/stores/audit-log.service';
import { DiscoveryStore } from '@app/core/stores/discovery.store';
import {
  INGEST_STAGES,
  buildInitialSteps,
  computeSha256Hex,
  inferSourceFromFileName,
  normalizeExtractedText,
} from '@app/core/utils/ingest.utils';
import {
  DEMO_FILE_NAMES,
  SEED_INGEST_JOBS,
} from '@app/pages/dashboard/ingest/data/ingest.data';

@Injectable({ providedIn: 'root' })
export class IngestStore {
  // State
  private readonly router = inject(Router);
  private readonly discoveryStore = inject(DiscoveryStore);
  private readonly auditLog = inject(AuditLogService);
  private readonly authService = inject(AuthService);
  private readonly _jobs = signal<IngestJob[]>(SEED_INGEST_JOBS.map((job) => ({ ...job, steps: [...job.steps] })));
  private readonly _selectedJobId = signal<string | null>(null);
  private readonly _isRefreshing = signal(false);
  private nextJobNumber = 2407;
  private demoPullCounter = 0;

  // Derived
  readonly jobs = this._jobs.asReadonly();
  readonly selectedJobId = this._selectedJobId.asReadonly();
  readonly isRefreshing = this._isRefreshing.asReadonly();

  readonly totalCount = computed(() => this._jobs().length);
  readonly inQueueCount = computed(
    () => this._jobs().filter((job) => job.status === 'PENDING' || job.status === 'PROCESSING').length,
  );
  readonly failedCount = computed(() => this._jobs().filter((job) => job.status === 'FAILED').length);
  readonly fileDupeCount = computed(
    () => this._jobs().filter((job) => job.dedupeOutcome === 'FILE_DUPE').length,
  );
  readonly bodyDupeCount = computed(
    () => this._jobs().filter((job) => job.dedupeOutcome === 'BODY_DUPE').length,
  );
  readonly selectedJob = computed(
    () => this._jobs().find((job) => job.id === this._selectedJobId()) ?? null,
  );

  // Actions
  selectJob(jobId: string | null): void {
    this._selectedJobId.set(jobId);
  }

  proceedToDiscovery(job: IngestJob): void {
    if (!job.readyForDiscovery) return;
    this.discoveryStore.ingestJobToDiscovery(job);
    this._selectedJobId.set(null);
    void this.router.navigate(['/discovery'], {
      queryParams: { jobId: job.id },
    });
  }

  async refreshQueue(): Promise<void> {
    this._isRefreshing.set(true);
    await this.delay(350);
    this._isRefreshing.set(false);
  }

  async ingestRealFile(file: File, sourceOverride?: IngestSource): Promise<string> {
    const jobId = this.createJobId();
    const source = sourceOverride ?? inferSourceFromFileName(file.name);
    const job: IngestJob = {
      id: jobId,
      fileName: file.name,
      sizeBytes: file.size,
      source,
      status: 'PENDING',
      currentStage: 'UPLOAD',
      dedupeOutcome: 'PENDING',
      fileHash: null,
      bodyHash: null,
      steps: buildInitialSteps(),
      createdAt: new Date().toISOString(),
      readyForDiscovery: false,
    };

    this._jobs.update((list) => [job, ...list]);
    this._selectedJobId.set(jobId);
    this.auditLog.log({
      eventType: 'Job',
      title: 'Job Created',
      description: `Queued uploaded file ${file.name} for 9-stage ingestion pipeline.`,
      actor: this.authService.userEmail() ?? 'demo@chainetl.local',
      metadata: jobId,
    });

    void this.runPipelineFromStage(jobId, 0, { file });
    return jobId;
  }

  enqueueDemoJob(source: IngestSource, options: DemoJobOptions = {}): string {
    const jobId = this.createJobId();
    const candidates = DEMO_FILE_NAMES[source];
    const index = this.demoPullCounter++;
    const fileName = options.simulateFailure
      ? `corrupt_archive_${jobId.toLowerCase()}.csv.gz`
      : candidates[index % candidates.length];

    const syntheticText = options.simulateFailure
      ? `corrupt-gzip-payload-${jobId}`
      : `demo-${source.toLowerCase()}-${fileName}-${jobId}-${Date.now()}`;

    const job: IngestJob = {
      id: jobId,
      fileName,
      sizeBytes: 120_000 + (index % 5) * 85_000,
      source,
      status: 'PENDING',
      currentStage: 'UPLOAD',
      dedupeOutcome: 'PENDING',
      fileHash: null,
      bodyHash: null,
      steps: buildInitialSteps(),
      createdAt: new Date().toISOString(),
      readyForDiscovery: false,
    };

    this._jobs.update((list) => [job, ...list]);
    this._selectedJobId.set(jobId);
    this.auditLog.log({
      eventType: 'Job',
      title: 'Job Created',
      description: `Queued simulated ${source} ingestion job (${fileName}).`,
      actor: this.authService.userEmail() ?? 'demo@chainetl.local',
      metadata: jobId,
    });

    void this.runPipelineFromStage(jobId, 0, {
      syntheticText,
      simulateFailure: options.simulateFailure,
    });

    return jobId;
  }

  retryJob(jobId: string): void {
    const target = this._jobs().find((job) => job.id === jobId);
    if (!target || target.status !== 'FAILED') return;

    const failedIndex = target.steps.findIndex((step) => step.status === 'FAILED');
    const resumeIndex = failedIndex >= 0 ? failedIndex : 0;

    const resetSteps = target.steps.map((step, index) =>
      index >= resumeIndex ? { stage: step.stage, label: step.label, status: 'WAITING' as const } : step,
    );

    this.patchJob(jobId, {
      status: 'PROCESSING',
      currentStage: INGEST_STAGES[resumeIndex].stage,
      errorMessage: undefined,
      steps: resetSteps,
      readyForDiscovery: false,
    });

    this.auditLog.log({
      eventType: 'Job',
      title: 'Job Retried',
      description: `Retried failed job ${target.fileName} from ${INGEST_STAGES[resumeIndex].label}.`,
      actor: this.authService.userEmail() ?? 'demo@chainetl.local',
      metadata: jobId,
    });

    const syntheticText = `recovered-${target.source.toLowerCase()}-${target.fileName}-${target.id}`;
    void this.runPipelineFromStage(jobId, resumeIndex, { syntheticText });
  }

  // Pipeline Runner
  private async runPipelineFromStage(
    jobId: string,
    startIndex: number,
    context: { file?: File; syntheticText?: string; simulateFailure?: boolean },
  ): Promise<void> {
    let rawBuffer: ArrayBuffer | null = null;
    let normalizedText = '';

    for (let index = startIndex; index < INGEST_STAGES.length; index++) {
      const { stage } = INGEST_STAGES[index];
      this.setStepState(jobId, stage, 'RUNNING');
      this.patchJob(jobId, { status: 'PROCESSING', currentStage: stage });

      const stepMs = 260 + Math.floor(Math.random() * 190);
      await this.delay(stepMs);

      if (stage === 'UPLOAD') {
        if (context.file) {
          rawBuffer = await context.file.arrayBuffer();
        } else {
          rawBuffer = new TextEncoder().encode(context.syntheticText ?? jobId).buffer;
        }
        this.setStepState(jobId, stage, 'DONE', stepMs, context.file ? 'File buffered locally' : 'Connector payload staged');
        continue;
      }

      if (stage === 'FILE_SHA256') {
        const buffer = rawBuffer ?? new TextEncoder().encode(context.syntheticText ?? jobId).buffer;
        const hash = await computeSha256Hex(buffer);
        this.patchJob(jobId, { fileHash: hash });
        this.setStepState(jobId, stage, 'DONE', stepMs, 'Baseline recorded');
        continue;
      }

      if (stage === 'FILE_DEDUPE') {
        const current = this.findJob(jobId);
        const duplicate = current?.fileHash
          ? this._jobs().find((other) => other.id !== jobId && other.fileHash === current.fileHash)
          : undefined;

        if (duplicate) {
          this.setStepState(jobId, stage, 'DONE', stepMs, `Exact match with ${duplicate.id}`);
          this.skipRange(jobId, index + 1, INGEST_STAGES.length - 2, 'Skipped (file dupe)');
          this.setStepState(jobId, 'COMPLETE', 'DONE', 60, 'Suppressed as file duplicate');
          this.patchJob(jobId, {
            status: 'COMPLETED',
            currentStage: 'COMPLETE',
            dedupeOutcome: 'FILE_DUPE',
            duplicateOfJobId: duplicate.id,
            readyForDiscovery: false,
          });
          return;
        }

        this.setStepState(jobId, stage, 'DONE', stepMs, 'No file-hash match');
        continue;
      }

      if (stage === 'CONTENT_EXTRACT') {
        if (context.simulateFailure) {
          const message = 'Corrupt GZIP header detected at offset 0x04.';
          this.setStepState(jobId, stage, 'FAILED', stepMs, 'Corrupt GZIP header');
          this.patchJob(jobId, {
            status: 'FAILED',
            currentStage: stage,
            errorMessage: message,
            readyForDiscovery: false,
          });
          return;
        }

        const text = context.file ? await context.file.text() : (context.syntheticText ?? jobId);
        normalizedText = normalizeExtractedText(text);
        this.setStepState(jobId, stage, 'DONE', stepMs, `Extracted ${text.length} chars`);
        continue;
      }

      if (stage === 'NORMALIZATION') {
        if (!normalizedText) {
          const text = context.file ? await context.file.text() : (context.syntheticText ?? jobId);
          normalizedText = normalizeExtractedText(text);
        }
        this.setStepState(jobId, stage, 'DONE', stepMs, 'Whitespace & casing normalized');
        continue;
      }

      if (stage === 'BODY_SHA256') {
        const encoded = new TextEncoder().encode(normalizedText).buffer;
        const bodyHash = await computeSha256Hex(encoded);
        this.patchJob(jobId, { bodyHash });
        this.setStepState(jobId, stage, 'DONE', stepMs, 'Body hash computed');
        continue;
      }

      if (stage === 'BODY_DEDUPE') {
        const current = this.findJob(jobId);
        const duplicate = current?.bodyHash
          ? this._jobs().find((other) => other.id !== jobId && other.bodyHash === current.bodyHash)
          : undefined;

        if (duplicate) {
          this.setStepState(jobId, stage, 'DONE', stepMs, `Content match with ${duplicate.id}`);
          this.setStepState(jobId, 'VALIDATION', 'SKIPPED', undefined, 'Skipped (body dupe)');
          this.setStepState(jobId, 'COMPLETE', 'DONE', 60, 'Suppressed as body duplicate');
          this.patchJob(jobId, {
            status: 'COMPLETED',
            currentStage: 'COMPLETE',
            dedupeOutcome: 'BODY_DUPE',
            duplicateOfJobId: duplicate.id,
            readyForDiscovery: false,
          });
          return;
        }

        this.setStepState(jobId, stage, 'DONE', stepMs, 'No body match found');
        continue;
      }

      if (stage === 'VALIDATION') {
        this.setStepState(jobId, stage, 'DONE', stepMs, 'Schema checks passed');
        continue;
      }

      if (stage === 'COMPLETE') {
        this.setStepState(jobId, stage, 'DONE', stepMs, 'Ready for ECA Discovery');
        this.patchJob(jobId, {
          status: 'COMPLETED',
          currentStage: 'COMPLETE',
          dedupeOutcome: 'UNIQUE',
          readyForDiscovery: true,
        });
      }
    }
  }

  // Helpers
  private createJobId(): string {
    return `JOB-${this.nextJobNumber++}`;
  }

  private findJob(jobId: string): IngestJob | undefined {
    return this._jobs().find((job) => job.id === jobId);
  }

  private patchJob(jobId: string, patch: Partial<IngestJob>): void {
    this._jobs.update((list) =>
      list.map((job) => (job.id === jobId ? { ...job, ...patch } : job)),
    );
  }

  private setStepState(
    jobId: string,
    stage: IngestStage,
    status: StageStep['status'],
    durationMs?: number,
    note?: string,
  ): void {
    this._jobs.update((list) =>
      list.map((job) => {
        if (job.id !== jobId) return job;
        return {
          ...job,
          steps: job.steps.map((step) =>
            step.stage === stage ? { ...step, status, durationMs, note } : step,
          ),
        };
      }),
    );
  }

  private skipRange(jobId: string, fromIndex: number, toIndex: number, note: string): void {
    for (let i = fromIndex; i <= toIndex; i++) {
      this.setStepState(jobId, INGEST_STAGES[i].stage, 'SKIPPED', undefined, note);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
