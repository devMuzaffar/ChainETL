/*
   Discovery Record Table

   Displays normalized discovery records inside `<app-card>` with linked ingest
   job IDs, source icons, risk flag badges, triage badges, quick toggle actions,
   tooltips, and empty state.
*/

import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBan,
  lucideCheck,
  lucideEye,
  lucideInbox,
  lucideRotateCcw,
  lucideX,
} from '@ng-icons/lucide';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import { RowsPerPage } from '@app/components/dashboard/rows-per-page/rows-per-page';
import { TablePagination } from '@app/components/dashboard/table-pagination/table-pagination';
import {
  DiscoveryFlagType,
  DiscoveryRecord,
  TriageStatus,
} from '@app/core/models/discovery.models';
import {
  flagLabel,
  formatOccurredAt,
} from '@app/core/utils/discovery.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';

// Constants
const DEFAULT_PAGE_SIZE = 5;

// Types
export interface TriageChangeEvent {
  readonly recordId: string;
  readonly status: TriageStatus;
}

@Component({
  selector: 'app-discovery-record-table',
  imports: [
    NgIcon,
    AppCard,
    RowsPerPage,
    TablePagination,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmEmptyImports,
    HlmTableImports,
    HlmTooltipImports,
  ],
  providers: [
    provideIcons({
      lucideBan,
      lucideCheck,
      lucideEye,
      lucideInbox,
      lucideRotateCcw,
      lucideX,
    }),
  ],
  templateUrl: './discovery-record-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class DiscoveryRecordTable {
  // Vars
  readonly records = input.required<readonly DiscoveryRecord[]>();
  readonly selectedRecordId = input<string | null>(null);

  readonly inspectRequested = output<string>();
  readonly triageChanged = output<TriageChangeEvent>();
  readonly clearFiltersRequested = output<void>();

  readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  readonly currentPage = signal(1);
  readonly checkedIds = signal<ReadonlySet<string>>(new Set());

  // Derived
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.records().length / this.pageSize())));
  readonly safeCurrentPage = computed(() => Math.min(Math.max(1, this.currentPage()), this.totalPages()));
  readonly paginatedRecords = computed(() => {
    const size = this.pageSize();
    const start = (this.safeCurrentPage() - 1) * size;
    return this.records().slice(start, start + size);
  });

  readonly checkedCount = computed(() => this.checkedIds().size);

  readonly allPageChecked = computed(() => {
    const page = this.paginatedRecords();
    const checked = this.checkedIds();
    return page.length > 0 && page.every((record) => checked.has(record.id));
  });

  readonly somePageChecked = computed(() => {
    const page = this.paginatedRecords();
    const checked = this.checkedIds();
    const count = page.filter((record) => checked.has(record.id)).length;
    return count > 0 && count < page.length;
  });

  // Handlers
  onPageSizeChange(value: number): void {
    this.pageSize.set(value);
    this.currentPage.set(1);
  }

  isRowChecked(recordId: string): boolean {
    return this.checkedIds().has(recordId);
  }

  onRowCheckboxChange(recordId: string, checked: boolean): void {
    this.checkedIds.update((current) => {
      const next = new Set(current);
      if (checked) {
        next.add(recordId);
      } else {
        next.delete(recordId);
      }
      return next;
    });
  }

  onToggleAllOnPage(checked: boolean): void {
    this.checkedIds.update((current) => {
      const next = new Set(current);
      for (const record of this.paginatedRecords()) {
        if (checked) {
          next.add(record.id);
        } else {
          next.delete(record.id);
        }
      }
      return next;
    });
  }

  applyBulkTriage(status: TriageStatus): void {
    for (const recordId of this.checkedIds()) {
      this.triageChanged.emit({ recordId, status });
    }
    this.clearSelection();
  }

  clearSelection(): void {
    this.checkedIds.set(new Set());
  }

  // Helpers
  uniqueFlagTypes(record: DiscoveryRecord): DiscoveryFlagType[] {
    return Array.from(new Set(record.flags.map((flag) => flag.type)));
  }

  displayFlagLabel(type: DiscoveryFlagType): string {
    return flagLabel(type);
  }

  flagBadgeClass(type: DiscoveryFlagType): string {
    switch (type) {
      case 'PII':
        return 'border-status-amber/25 bg-status-amber-soft text-status-amber';
      case 'FINANCIAL':
        return 'border-status-blue/25 bg-status-blue-soft text-status-blue';
      case 'PRIVILEGE':
        return '';
    }
  }

  triageBadgeLabel(status: TriageStatus): string {
    switch (status) {
      case 'INCLUDED':
        return 'Included';
      case 'EXCLUDED':
        return 'Excluded';
      case 'UNREVIEWED':
        return 'Unreviewed';
    }
  }

  triageBadgeClass(status: TriageStatus): string {
    switch (status) {
      case 'INCLUDED':
        return 'border-brand-accent/30 bg-brand-accent/12 text-brand-accent';
      case 'EXCLUDED':
        return 'border-border bg-secondary text-muted-foreground line-through';
      case 'UNREVIEWED':
        return 'border-border bg-muted text-muted-foreground';
    }
  }

  formattedTime(isoDate: string): string {
    return formatOccurredAt(isoDate);
  }
}
