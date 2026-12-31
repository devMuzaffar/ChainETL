/*
   Audit Log

   Defensible, reverse-chronological workspace audit trail with date/user/type
   filtering, CSV Blob export, and browser Print/PDF output on the dashboard grid.
*/

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucidePrinter } from '@ng-icons/lucide';
import { PageHeader } from '@app/components/dashboard/page-header/page-header';
import { AuditEventTypeFilter } from '@app/core/models/audit.models';
import { AuditLogService } from '@app/core/stores/audit-log.service';
import { toLocalDateKey } from '@app/core/utils/audit.utils';
import { AuditEventFeed } from '@app/pages/dashboard/audit/components/audit-event-feed/audit-event-feed';
import { AuditFilterBar } from '@app/pages/dashboard/audit/components/audit-filter-bar/audit-filter-bar';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-audit',
  imports: [
    NgIcon,
    PageHeader,
    AuditFilterBar,
    AuditEventFeed,
    HlmButtonImports,
  ],
  providers: [provideIcons({ lucideDownload, lucidePrinter })],
  templateUrl: './audit.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Audit {
  // Vars
  private readonly auditLog = inject(AuditLogService);

  readonly fromDate = signal('');
  readonly toDate = signal('');
  readonly actorFilter = signal('ALL');
  readonly eventTypeFilter = signal<AuditEventTypeFilter>('ALL');

  // Derived
  readonly actors = this.auditLog.distinctActors;

  readonly hasActiveFilters = computed(
    () =>
      Boolean(this.fromDate()) ||
      Boolean(this.toDate()) ||
      this.actorFilter() !== 'ALL' ||
      this.eventTypeFilter() !== 'ALL',
  );

  readonly filteredEvents = computed(() => {
    const from = this.fromDate();
    const to = this.toDate();
    const actor = this.actorFilter();
    const type = this.eventTypeFilter();

    return this.auditLog.events().filter((event) => {
      const eventDateKey = toLocalDateKey(event.timestamp);
      if (from && eventDateKey < from) return false;
      if (to && eventDateKey > to) return false;
      if (actor !== 'ALL' && event.actor !== actor) return false;
      if (type !== 'ALL' && event.eventType !== type) return false;
      return true;
    });
  });

  // Handlers
  clearFilters(): void {
    this.fromDate.set('');
    this.toDate.set('');
    this.actorFilter.set('ALL');
    this.eventTypeFilter.set('ALL');
  }

  exportCsv(): void {
    this.auditLog.exportFilteredCsv(this.filteredEvents());
  }

  printLog(): void {
    globalThis.print?.();
  }
}
