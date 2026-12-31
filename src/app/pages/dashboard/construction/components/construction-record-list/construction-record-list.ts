/*
   Construction Record List

   Fixed-height left master pane containing debounced search input, compact
   Source and Record Type Spartan selects, count strip, and scrollable list of
   Procore and Primavera P6 records with independent export checkboxes.
*/

import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInbox, lucideSearch } from '@ng-icons/lucide';
import { RowsPerPage } from '@app/components/dashboard/rows-per-page/rows-per-page';
import { TablePagination } from '@app/components/dashboard/table-pagination/table-pagination';
import {
  ConstructionRecord,
  ConstructionSource,
  ConstructionSourceFilter,
  ConstructionTypeFilter,
  WorkflowStatus,
} from '@app/core/models/construction.models';
import { sourceBadgeClass, workflowDotClass } from '@app/core/utils/construction.utils';
import {
  CONSTRUCTION_SOURCE_OPTIONS,
  CONSTRUCTION_TYPE_OPTIONS,
} from '@app/pages/dashboard/construction/data/construction.data';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';

// Constants
const DEFAULT_PAGE_SIZE = 5;

@Component({
  selector: 'app-construction-record-list',
  imports: [
    NgIcon,
    RowsPerPage,
    TablePagination,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmEmptyImports,
    HlmInputImports,
    HlmSelectImports,
  ],
  providers: [provideIcons({ lucideInbox, lucideSearch })],
  templateUrl: './construction-record-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ConstructionRecordList {
  // Vars
  readonly records = input.required<readonly ConstructionRecord[]>();
  readonly selectedRecordId = input<string | null>(null);
  readonly searchValue = input.required<string>();
  readonly sourceFilter = input.required<ConstructionSourceFilter>();
  readonly typeFilter = input.required<ConstructionTypeFilter>();
  readonly exportCount = input.required<number>();

  readonly searchChanged = output<string>();
  readonly sourceChanged = output<ConstructionSourceFilter>();
  readonly typeChanged = output<ConstructionTypeFilter>();
  readonly recordSelected = output<string>();
  readonly exportToggled = output<string>();
  readonly clearFiltersRequested = output<void>();

  readonly sourceOptions = CONSTRUCTION_SOURCE_OPTIONS;
  readonly typeOptions = CONSTRUCTION_TYPE_OPTIONS;

  readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  readonly currentPage = signal(1);

  readonly sourceItemToString = (value: ConstructionSourceFilter): string =>
    this.sourceOptions.find((option) => option.value === value)?.label ?? value;

  readonly typeItemToString = (value: ConstructionTypeFilter): string =>
    this.typeOptions.find((option) => option.value === value)?.label ?? value;

  // Derived
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.records().length / this.pageSize())),
  );

  readonly safeCurrentPage = computed(() =>
    Math.min(Math.max(1, this.currentPage()), this.totalPages()),
  );

  readonly paginatedRecords = computed(() => {
    const size = this.pageSize();
    const start = (this.safeCurrentPage() - 1) * size;
    return this.records().slice(start, start + size);
  });

  readonly countLabel = computed(() => {
    const total = this.records().length;
    const exported = this.exportCount();
    const recordWord = total === 1 ? 'record' : 'records';
    return `${total} ${recordWord} · ${exported} marked for export`;
  });

  constructor() {
    effect(() => {
      // Reset to page 1 whenever search or dropdown filters change.
      this.searchValue();
      this.sourceFilter();
      this.typeFilter();
      this.currentPage.set(1);
    });
  }

  // Handlers
  onPageSizeChange(value: number): void {
    this.pageSize.set(value);
    this.currentPage.set(1);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChanged.emit(value);
  }

  onSourceChange(
    value: ConstructionSourceFilter | ConstructionSourceFilter[] | null | undefined,
  ): void {
    if (typeof value === 'string') {
      this.sourceChanged.emit(value);
    }
  }

  onTypeChange(
    value: ConstructionTypeFilter | ConstructionTypeFilter[] | null | undefined,
  ): void {
    if (typeof value === 'string') {
      this.typeChanged.emit(value);
    }
  }

  onToggleExport(recordId: string): void {
    this.exportToggled.emit(recordId);
  }

  // Helpers
  getSourceBadgeClass(source: ConstructionSource): string {
    return sourceBadgeClass(source);
  }

  getStatusDotClass(status: WorkflowStatus): string {
    return workflowDotClass(status);
  }
}
