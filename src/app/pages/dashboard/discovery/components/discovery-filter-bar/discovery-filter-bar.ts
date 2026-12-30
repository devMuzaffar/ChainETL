/*
   Discovery Filter Bar

   Toolbar strip inside `<app-card>` with search on the left and status,
   source, and dataset Spartan selects plus clear filters on the right.
*/

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import {
  DiscoveryDatasetOption,
  DiscoverySourceFilter,
  DiscoveryTabFilter,
} from '@app/core/models/discovery.models';
import {
  DISCOVERY_SOURCE_OPTIONS,
  DISCOVERY_TAB_OPTIONS,
} from '@app/pages/dashboard/discovery/data/discovery.data';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';

@Component({
  selector: 'app-discovery-filter-bar',
  imports: [
    NgIcon,
    AppCard,
    HlmInputImports,
    HlmSelectImports,
  ],
  providers: [provideIcons({ lucideSearch })],
  templateUrl: './discovery-filter-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class DiscoveryFilterBar {
  // Vars
  readonly tabFilter = input.required<DiscoveryTabFilter>();
  readonly searchValue = input.required<string>();
  readonly sourceFilter = input.required<DiscoverySourceFilter>();
  readonly datasetFilter = input.required<string>();
  readonly datasets = input.required<readonly DiscoveryDatasetOption[]>();

  readonly tabChanged = output<DiscoveryTabFilter>();
  readonly searchChanged = output<string>();
  readonly sourceChanged = output<DiscoverySourceFilter>();
  readonly datasetChanged = output<string>();

  readonly tabOptions = DISCOVERY_TAB_OPTIONS;
  readonly sourceOptions = DISCOVERY_SOURCE_OPTIONS;

  readonly tabItemToString = (value: DiscoveryTabFilter): string =>
    value === 'ALL'
      ? 'All statuses'
      : (this.tabOptions.find((option) => option.value === value)?.label ?? value);

  readonly sourceItemToString = (value: DiscoverySourceFilter): string =>
    this.sourceOptions.find((option) => option.value === value)?.label ?? value;

  readonly datasetItemToString = (value: string): string => {
    if (value === 'ALL') return 'All datasets';
    return this.datasets().find((dataset) => dataset.jobId === value)?.fileName ?? value;
  };

  // Handlers
  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChanged.emit(value);
  }

  onTabChange(value: DiscoveryTabFilter | DiscoveryTabFilter[] | null | undefined): void {
    if (typeof value === 'string') {
      this.tabChanged.emit(value);
    }
  }

  onSourceChange(value: DiscoverySourceFilter | DiscoverySourceFilter[] | null | undefined): void {
    if (typeof value === 'string') {
      this.sourceChanged.emit(value);
    }
  }

  onDatasetChange(value: string | string[] | null | undefined): void {
    if (typeof value === 'string') {
      this.datasetChanged.emit(value);
    }
  }
}
