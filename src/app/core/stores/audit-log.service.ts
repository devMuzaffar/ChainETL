/*
   Audit Log Service

   Shared signal-backed service recording plain-language workspace events from
   Ingest, Discovery, Construction, Export, and Auth flows with CSV download.
*/

import { Injectable, computed, signal } from '@angular/core';
import { AuditEvent } from '@app/core/models/audit.models';
import { exportAuditEventsToCsv } from '@app/core/utils/audit.utils';
import { triggerBlobDownload } from '@app/core/utils/export.utils';
import { SEED_AUDIT_EVENTS } from '@app/pages/dashboard/audit/data/audit.data';

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  // State
  private readonly _events = signal<AuditEvent[]>(SEED_AUDIT_EVENTS.map((event) => ({ ...event })));
  private nextEventNumber = 1011;

  // Derived
  readonly events = this._events.asReadonly();

  readonly distinctActors = computed(() =>
    Array.from(new Set(this._events().map((event) => event.actor))).sort((a, b) =>
      a.localeCompare(b),
    ),
  );

  // Actions
  log(event: Omit<AuditEvent, 'id' | 'timestamp'>): AuditEvent {
    const entry: AuditEvent = {
      ...event,
      id: `AUD-${this.nextEventNumber++}`,
      timestamp: new Date().toISOString(),
    };
    this._events.update((list) => [entry, ...list]);
    return entry;
  }

  exportFilteredCsv(events: readonly AuditEvent[]): void {
    if (events.length === 0) return;
    const csv = exportAuditEventsToCsv(events);
    triggerBlobDownload(csv, 'chainetl-audit-log.csv', 'text/csv;charset=utf-8;');
  }
}
