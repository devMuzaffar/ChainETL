/*
   Export Store

   Tracks extraction package history and live queued item counts computed
   directly from DiscoveryStore and ConstructionStore without duplicate state,
   handling simulated generation, real Blob downloads, and audit logging.
*/

import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import {
  AttachmentRule,
  ConversationGrouping,
  DatColumnKey,
  ExportFormat,
  ExtractionJob,
} from '@app/core/models/export.models';
import { AuditLogService } from '@app/core/stores/audit-log.service';
import { ConstructionStore } from '@app/core/stores/construction.store';
import { DiscoveryStore } from '@app/core/stores/discovery.store';
import {
  buildDatContent,
  buildRsmfPayload,
  estimatePackageSizeKb,
  filterDiscoveryByAttachmentRule,
  sanitizeFileSlug,
  triggerBlobDownload,
} from '@app/core/utils/export.utils';
import { SEED_EXTRACTION_JOBS } from '@app/pages/dashboard/export/data/export.data';

// Types
export interface GenerateExtractionRequest {
  readonly subsetName: string;
  readonly matterRef: string;
  readonly description?: string;
  readonly formats: readonly ExportFormat[];
  readonly datColumns: readonly DatColumnKey[];
  readonly grouping: ConversationGrouping;
  readonly attachmentRule: AttachmentRule;
  readonly excludeZeroByte: boolean;
}

@Injectable({ providedIn: 'root' })
export class ExportStore {
  // State
  private readonly discoveryStore = inject(DiscoveryStore);
  private readonly constructionStore = inject(ConstructionStore);
  private readonly auditLog = inject(AuditLogService);
  private readonly authService = inject(AuthService);

  private readonly _jobs = signal<ExtractionJob[]>(
    SEED_EXTRACTION_JOBS.map((job) => ({
      ...job,
      formats: [...job.formats],
      datColumns: job.datColumns ? [...job.datColumns] : undefined,
    })),
  );
  private readonly _isGenerating = signal(false);
  private readonly _lastStatusMessage = signal<string | null>(null);
  private nextExtractionNumber = 104;

  // Derived (Live from Discovery & Construction — zero duplicate selection state)
  readonly jobs = this._jobs.asReadonly();
  readonly isGenerating = this._isGenerating.asReadonly();
  readonly lastStatusMessage = this._lastStatusMessage.asReadonly();

  readonly includedDiscoveryRecords = computed(() =>
    this.discoveryStore.records().filter((record) => record.triageStatus === 'INCLUDED'),
  );

  readonly exportedConstructionRecords = computed(() =>
    this.constructionStore.records().filter((record) => record.selectedForExport),
  );

  readonly discoveryCount = computed(() => this.includedDiscoveryRecords().length);
  readonly constructionCount = computed(() => this.exportedConstructionRecords().length);
  readonly totalQueuedCount = computed(() => this.discoveryCount() + this.constructionCount());

  // Actions
  clearStatusMessage(): void {
    this._lastStatusMessage.set(null);
  }

  async generateAndDownload(request: GenerateExtractionRequest): Promise<ExtractionJob | null> {
    if (this._isGenerating() || request.formats.length === 0) return null;

    this._isGenerating.set(true);
    this._lastStatusMessage.set(null);

    await this.delay(400);

    const filteredDiscovery = filterDiscoveryByAttachmentRule(
      this.includedDiscoveryRecords(),
      request.attachmentRule,
    );
    const constructionRecords = this.exportedConstructionRecords();
    const subsetName = request.subsetName.trim() || 'Untitled Extraction';
    const matterRef = request.matterRef.trim() || 'Acme Corp v. Horizon';
    const jobId = `EXT-${this.nextExtractionNumber++}`;
    const estimatedSizeKb = estimatePackageSizeKb(
      filteredDiscovery.length,
      constructionRecords.length,
      request.formats,
      request.grouping,
    );

    const job: ExtractionJob = {
      id: jobId,
      subsetName,
      matterRef,
      description: request.description?.trim() || undefined,
      formats: [...request.formats],
      datColumns: [...request.datColumns],
      grouping: request.grouping,
      attachmentRule: request.attachmentRule,
      excludeZeroByte: request.excludeZeroByte,
      discoveryCount: filteredDiscovery.length,
      constructionCount: constructionRecords.length,
      estimatedSizeKb,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    };

    this._jobs.update((list) => [job, ...list]);
    this.downloadJobFiles(job, filteredDiscovery, constructionRecords);

    const actor = this.currentActor();
    this.auditLog.log({
      eventType: 'Output',
      title: 'Extraction Created',
      description: `Created ${subsetName} (${job.discoveryCount} Discovery, ${job.constructionCount} Construction) in ${job.formats.join(', ')} format.`,
      actor,
      metadata: job.id,
    });
    this.auditLog.log({
      eventType: 'Output',
      title: 'Output File Downloaded',
      description: `Downloaded generated ${job.formats.join(', ')} load file(s) for ${subsetName}.`,
      actor,
      metadata: job.id,
    });

    this._isGenerating.set(false);
    this._lastStatusMessage.set(
      `Generated ${job.id} (${subsetName}) with ${job.discoveryCount + job.constructionCount} items.`,
    );
    return job;
  }

  redownloadJob(job: ExtractionJob): void {
    const filteredDiscovery = filterDiscoveryByAttachmentRule(
      this.includedDiscoveryRecords(),
      job.attachmentRule ?? 'ANY',
    );
    const constructionRecords = this.exportedConstructionRecords();
    this.downloadJobFiles(job, filteredDiscovery, constructionRecords);

    this.auditLog.log({
      eventType: 'Output',
      title: 'Output File Downloaded',
      description: `Re-downloaded ${job.formats.join(', ')} package for ${job.subsetName}.`,
      actor: this.currentActor(),
      metadata: job.id,
    });
    this._lastStatusMessage.set(`Re-downloaded files for ${job.id} (${job.subsetName}).`);
  }

  // Helpers
  private downloadJobFiles(
    job: ExtractionJob,
    discoveryRecords: ReturnType<ExportStore['includedDiscoveryRecords']>,
    constructionRecords: ReturnType<ExportStore['exportedConstructionRecords']>,
  ): void {
    const slug = sanitizeFileSlug(job.subsetName);

    if (job.formats.includes('DAT')) {
      const dat = buildDatContent(
        discoveryRecords,
        constructionRecords,
        job.datColumns ?? ['BEGDOC', 'CUSTODIAN', 'SOURCE', 'SHA256', 'CREATED_AT', 'STATUS'],
      );
      triggerBlobDownload(dat, `${slug}-${job.id.toLowerCase()}.dat`, 'text/plain;charset=utf-8;');
    }

    if (job.formats.includes('RSMF')) {
      const rsmf = buildRsmfPayload({
        subsetName: job.subsetName,
        matterRef: job.matterRef,
        grouping: job.grouping,
        attachmentRule: job.attachmentRule ?? 'ANY',
        excludeZeroByte: job.excludeZeroByte,
        discoveryRecords,
        constructionRecords,
      });
      triggerBlobDownload(
        rsmf,
        `${slug}-${job.id.toLowerCase()}.rsmf.json`,
        'application/json;charset=utf-8;',
      );
    }

    if (job.formats.includes('SUMMARY')) {
      globalThis.print?.();
    }
  }

  private currentActor(): string {
    return this.authService.userEmail() ?? 'demo@chainetl.local';
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
