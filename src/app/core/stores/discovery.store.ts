/*
   Discovery Store

   Tracks handed-off normalized discovery records using Angular signals,
   handling idempotent ingest handoffs, triage updates, notes, and CSV export.
*/

import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import {
  DiscoveryDatasetOption,
  DiscoveryRecord,
  TriageStatus,
} from '@app/core/models/discovery.models';
import { IngestJob } from '@app/core/models/ingest.models';
import { AuditLogService } from '@app/core/stores/audit-log.service';
import {
  exportDiscoveryRecordsToCsv,
  generateRecordsForJob,
} from '@app/core/utils/discovery.utils';
import { SEED_DISCOVERY_RECORDS } from '@app/pages/dashboard/discovery/data/discovery.data';

@Injectable({ providedIn: 'root' })
export class DiscoveryStore {
  // State
  private readonly auditLog = inject(AuditLogService);
  private readonly authService = inject(AuthService);
  private readonly _records = signal<DiscoveryRecord[]>(
    SEED_DISCOVERY_RECORDS.map((record) => ({
      ...record,
      metadata: { ...record.metadata },
      flags: [...record.flags],
    })),
  );
  private readonly _selectedRecordId = signal<string | null>(null);
  private readonly _mapperNotice = signal<string | null>(null);
  private nextRecordNumber = 1011;

  // Derived
  readonly records = this._records.asReadonly();
  readonly selectedRecordId = this._selectedRecordId.asReadonly();
  readonly mapperNotice = this._mapperNotice.asReadonly();

  readonly datasets = computed<DiscoveryDatasetOption[]>(() => {
    const map = new Map<string, DiscoveryDatasetOption>();
    for (const record of this._records()) {
      const existing = map.get(record.jobId);
      if (existing) {
        map.set(record.jobId, { ...existing, recordCount: existing.recordCount + 1 });
      } else {
        map.set(record.jobId, {
          jobId: record.jobId,
          fileName: record.fileName,
          source: record.source,
          recordCount: 1,
        });
      }
    }
    return Array.from(map.values());
  });

  readonly datasetCount = computed(() => this.datasets().length);
  readonly totalRecordsCount = computed(() => this._records().length);
  readonly flaggedCount = computed(
    () => this._records().filter((record) => record.flags.length > 0).length,
  );
  readonly includedCount = computed(
    () => this._records().filter((record) => record.triageStatus === 'INCLUDED').length,
  );

  readonly selectedRecord = computed(
    () => this._records().find((record) => record.id === this._selectedRecordId()) ?? null,
  );

  // Actions
  selectRecord(recordId: string | null): void {
    this._selectedRecordId.set(recordId);
  }

  clearMapperNotice(): void {
    this._mapperNotice.set(null);
  }

  ingestJobToDiscovery(job: IngestJob): void {
    const exists = this._records().some((record) => record.jobId === job.id);
    if (exists) return;

    const generated = generateRecordsForJob(job, this.nextRecordNumber);
    this.nextRecordNumber += generated.length;
    this._records.update((list) => [...generated, ...list]);
  }

  setTriageStatus(recordId: string, status: TriageStatus): void {
    this._records.update((list) =>
      list.map((record) => (record.id === recordId ? { ...record, triageStatus: status } : record)),
    );
    this.auditLog.log({
      eventType: 'Tag',
      title: 'Triage Updated',
      description: `Set triage status for ${recordId} to ${status}.`,
      actor: this.authService.userEmail() ?? 'demo@chainetl.local',
      metadata: recordId,
    });
  }

  saveTriageNote(recordId: string, note: string): void {
    this._records.update((list) =>
      list.map((record) => (record.id === recordId ? { ...record, triageNote: note.trim() } : record)),
    );
  }

  sendToSchemaMapper(): void {
    const count = this.includedCount();
    if (count === 0) return;
    const label = count === 1 ? 'record' : 'records';
    this._mapperNotice.set(
      `Prepared ${count} included ${label} for Schema Mapper. The Schema Mapper route is not wired yet.`,
    );
  }

  exportFilteredCsv(records: readonly DiscoveryRecord[]): void {
    if (records.length === 0) return;
    const csv = exportDiscoveryRecordsToCsv(records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chainetl-discovery-corpus.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
