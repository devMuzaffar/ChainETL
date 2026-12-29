/*
   Ingest Filter Bar

   Toolbar strip hosting the search box, Spartan select dropdowns for source
   and status filtering, and refresh / CSV export actions.
*/

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideRefreshCw, lucideSearch } from '@ng-icons/lucide';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import {
  SOURCE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  SourceFilter,
  StatusFilter,
} from '@app/pages/dashboard/ingest/data/ingest.data';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

@Component({
  selector: 'app-ingest-filter-bar',
  imports: [
    NgIcon,
    AppCard,
    HlmButtonImports,
    HlmInputImports,
    HlmSelectImports,
    HlmSpinnerImports,
  ],
  providers: [provideIcons({ lucideDownload, lucideRefreshCw, lucideSearch })],
  templateUrl: './ingest-filter-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class IngestFilterBar {
  // Vars
  readonly searchValue = input.required<string>();
  readonly sourceFilter = input.required<SourceFilter>();
  readonly statusFilter = input.required<StatusFilter>();
  readonly isRefreshing = input<boolean>(false);
  readonly canExport = input<boolean>(false);

  readonly searchChanged = output<string>();
  readonly sourceChanged = output<SourceFilter>();
  readonly statusChanged = output<StatusFilter>();
  readonly refreshRequested = output<void>();
  readonly exportRequested = output<void>();

  readonly sourceOptions = SOURCE_FILTER_OPTIONS;
  readonly statusOptions = STATUS_FILTER_OPTIONS;

  readonly sourceItemToString = (value: SourceFilter): string =>
    value === 'ALL'
      ? 'All sources'
      : (this.sourceOptions.find((option) => option.value === value)?.label ?? value);

  readonly statusItemToString = (value: StatusFilter): string =>
    value === 'ALL'
      ? 'All statuses'
      : (this.statusOptions.find((option) => option.value === value)?.label ?? value);

  // Handlers
  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChanged.emit(value);
  }

  onSourceChange(value: SourceFilter | SourceFilter[] | null | undefined): void {
    if (typeof value === 'string') {
      this.sourceChanged.emit(value);
    }
  }

  onStatusChange(value: StatusFilter | StatusFilter[] | null | undefined): void {
    if (typeof value === 'string') {
      this.statusChanged.emit(value);
    }
  }
}
