/*
   Audit Event Feed

   Displays filtered Audit Log events inside `<app-card>` as a paginated
   Spartan table matching the Ingest and Discovery table layout, with rows-per-page
   control, event type badges, target references, and empty state.
*/

import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBriefcase,
  lucideDownload,
  lucideFilter,
  lucideInbox,
  lucideLogIn,
  lucideShieldCheck,
  lucideTag,
} from '@ng-icons/lucide';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import { RowsPerPage } from '@app/components/dashboard/rows-per-page/rows-per-page';
import { TablePagination } from '@app/components/dashboard/table-pagination/table-pagination';
import { AuditEvent, AuditEventType } from '@app/core/models/audit.models';
import {
  auditEventBadgeClass,
  auditEventIcon,
  formatAuditDateHeader,
  formatAuditTime,
} from '@app/core/utils/audit.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmTableImports } from '@spartan-ng/helm/table';

// Constants
const DEFAULT_PAGE_SIZE = 10;

@Component({
  selector: 'app-audit-event-feed',
  imports: [
    NgIcon,
    AppCard,
    RowsPerPage,
    TablePagination,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmTableImports,
  ],
  providers: [
    provideIcons({
      lucideBriefcase,
      lucideDownload,
      lucideFilter,
      lucideInbox,
      lucideLogIn,
      lucideShieldCheck,
      lucideTag,
    }),
  ],
  templateUrl: './audit-event-feed.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class AuditEventFeed {
  // Vars
  readonly events = input.required<readonly AuditEvent[]>();
  readonly hasActiveFilters = input<boolean>(false);
  readonly clearRequested = output<void>();

  readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  readonly currentPage = signal(1);

  // Derived
  readonly sortedEvents = computed(() =>
    [...this.events()].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    ),
  );

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.sortedEvents().length / this.pageSize())),
  );

  readonly safeCurrentPage = computed(() =>
    Math.min(Math.max(1, this.currentPage()), this.totalPages()),
  );

  readonly paginatedEvents = computed(() => {
    const size = this.pageSize();
    const start = (this.safeCurrentPage() - 1) * size;
    return this.sortedEvents().slice(start, start + size);
  });

  constructor() {
    effect(() => {
      // Clamp back to page 1 when the filtered event list shrinks.
      if (this.currentPage() > this.totalPages()) {
        this.currentPage.set(1);
      }
    });
  }

  // Handlers
  onPageSizeChange(value: number): void {
    this.pageSize.set(value);
    this.currentPage.set(1);
  }

  // Helpers
  getIcon(type: AuditEventType): string {
    return auditEventIcon(type);
  }

  getBadgeClass(type: AuditEventType): string {
    return auditEventBadgeClass(type);
  }

  getDateLabel(isoDate: string): string {
    return formatAuditDateHeader(isoDate);
  }

  getTimeLabel(isoDate: string): string {
    return formatAuditTime(isoDate);
  }
}
