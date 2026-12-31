/*
   Construction Store

   Signal-backed state for structured Procore and Primavera P6 File-Triplet
   records, including real Web Crypto SHA-256 baseline hashing, live tamper
   simulation, integrity re-verification, and export selection tracking.
*/

import { Injectable, computed, signal } from '@angular/core';
import { ConstructionRecord } from '@app/core/models/construction.models';
import { computePayloadSha256 } from '@app/core/utils/construction.utils';
import { SEED_CONSTRUCTION_RECORDS } from '@app/pages/dashboard/construction/data/construction.data';

// Helpers
function cloneRecord(record: ConstructionRecord): ConstructionRecord {
  return {
    ...record,
    parent: {
      ...record.parent,
      drawingRevisions: record.parent.drawingRevisions.map((rev) => ({ ...rev })),
    },
    child: {
      ...record.child,
      comments: record.child.comments.map((comment) => ({ ...comment })),
      approvalTrail: record.child.approvalTrail.map((entry) => ({ ...entry })),
    },
    preserved: {
      ...record.preserved,
      rawPayload: { ...record.preserved.rawPayload },
    },
  };
}

function buildTamperedPayload(payload: Record<string, unknown>): Record<string, unknown> {
  if (typeof payload['costImpact'] === 'string') {
    return {
      ...payload,
      costImpact: `${payload['costImpact']} [TAMPERED]`,
    };
  }
  if (typeof payload['criticalPathVarianceDays'] === 'number') {
    return {
      ...payload,
      criticalPathVarianceDays: payload['criticalPathVarianceDays'] + 99,
    };
  }
  return {
    ...payload,
    status: `${String(payload['status'] ?? 'Unknown')} [TAMPERED]`,
  };
}

@Injectable({ providedIn: 'root' })
export class ConstructionStore {
  // State
  private readonly originalPayloads = new Map<string, Record<string, unknown>>();
  private readonly _records = signal<ConstructionRecord[]>(
    SEED_CONSTRUCTION_RECORDS.map((record) => {
      const cloned = cloneRecord(record);
      this.originalPayloads.set(cloned.id, { ...cloned.preserved.rawPayload });
      return cloned;
    }),
  );
  private readonly _selectedRecordId = signal<string | null>(
    SEED_CONSTRUCTION_RECORDS[0]?.id ?? null,
  );
  private readonly _exportNotice = signal<string | null>(null);
  private readonly initPromise: Promise<void>;

  // Derived
  readonly records = this._records.asReadonly();
  readonly selectedRecordId = this._selectedRecordId.asReadonly();
  readonly exportNotice = this._exportNotice.asReadonly();

  readonly selectedRecord = computed(
    () => this._records().find((record) => record.id === this._selectedRecordId()) ?? null,
  );

  readonly exportCount = computed(
    () => this._records().filter((record) => record.selectedForExport).length,
  );

  constructor() {
    this.initPromise = this.initializeBaselineHashes();
  }

  // Actions
  selectRecord(recordId: string | null): void {
    this._selectedRecordId.set(recordId);
  }

  toggleExport(recordId: string): void {
    this._records.update((list) =>
      list.map((record) =>
        record.id === recordId
          ? { ...record, selectedForExport: !record.selectedForExport }
          : record,
      ),
    );
  }

  async verifyIntegrity(recordId: string): Promise<void> {
    await this.initPromise;
    const target = this._records().find((record) => record.id === recordId);
    if (!target) return;

    const computedHash = await computePayloadSha256(target.preserved.rawPayload);
    const isMatch = computedHash === target.preserved.storedSha256;

    this._records.update((list) =>
      list.map((record) =>
        record.id === recordId
          ? {
              ...record,
              preserved: {
                ...record.preserved,
                lastComputedSha256: computedHash,
                integrityStatus: isMatch ? 'VERIFIED' : 'MISMATCH',
              },
            }
          : record,
      ),
    );
  }

  async toggleSimulateTamper(recordId: string): Promise<void> {
    await this.initPromise;
    const target = this._records().find((record) => record.id === recordId);
    if (!target) return;

    const willRestore = Boolean(target.preserved.isTamperSimulated);
    const original = this.originalPayloads.get(recordId) ?? target.preserved.rawPayload;
    const nextPayload = willRestore
      ? { ...original }
      : buildTamperedPayload(target.preserved.rawPayload);

    this._records.update((list) =>
      list.map((record) =>
        record.id === recordId
          ? {
              ...record,
              preserved: {
                ...record.preserved,
                isTamperSimulated: !willRestore,
                rawPayload: nextPayload,
              },
            }
          : record,
      ),
    );

    await this.verifyIntegrity(recordId);
  }

  proceedToExport(): void {
    const count = this.exportCount();
    if (count === 0) return;
    const label = count === 1 ? 'File-Triplet record' : 'File-Triplet records';
    this._exportNotice.set(
      `Prepared ${count} ${label} for the Extraction Wizard. The /export route is not wired yet.`,
    );
  }

  clearExportNotice(): void {
    this._exportNotice.set(null);
  }

  // Helpers
  private async initializeBaselineHashes(): Promise<void> {
    const hashedPairs = await Promise.all(
      this._records().map(async (record) => {
        const baseline = this.originalPayloads.get(record.id) ?? record.preserved.rawPayload;
        const hash = await computePayloadSha256(baseline);
        return [record.id, hash] as const;
      }),
    );
    const hashMap = new Map<string, string>(hashedPairs);

    this._records.update((list) =>
      list.map((record) => {
        const storedSha256 = hashMap.get(record.id);
        if (!storedSha256) return record;
        return {
          ...record,
          preserved: {
            ...record.preserved,
            storedSha256,
          },
        };
      }),
    );
  }
}
