/*
   Discovery

   Normalized evidence corpus screen coordinating KPI cards, debounced search
   and filter state, the discovery records table, and inspection drawer on the
   12-column dashboard grid.
*/

import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideCheckCircle2,
  lucideDatabase,
  lucideDownload,
  lucideFileText,
  lucideShieldAlert,
  lucideX,
} from '@ng-icons/lucide';
import { PageHeader } from '@app/components/dashboard/page-header/page-header';
import {
  DiscoverySourceFilter,
  DiscoveryTabFilter,
} from '@app/core/models/discovery.models';
import { DiscoveryStore } from '@app/core/stores/discovery.store';
import { DiscoveryFilterBar } from '@app/pages/dashboard/discovery/components/discovery-filter-bar/discovery-filter-bar';
import { DiscoveryKpiCard } from '@app/pages/dashboard/discovery/components/discovery-kpi-card/discovery-kpi-card';
import {
  DiscoveryRecordTable,
  TriageChangeEvent,
} from '@app/pages/dashboard/discovery/components/discovery-record-table/discovery-record-table';
import { RecordInspectionSheet } from '@app/pages/dashboard/discovery/components/record-inspection-sheet/record-inspection-sheet';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-discovery',
  imports: [
    NgIcon,
    PageHeader,
    DiscoveryKpiCard,
    DiscoveryFilterBar,
    DiscoveryRecordTable,
    RecordInspectionSheet,
    HlmAlertImports,
    HlmButtonImports,
  ],
  providers: [
    provideIcons({
      lucideArrowRight,
      lucideCheckCircle2,
      lucideDatabase,
      lucideDownload,
      lucideFileText,
      lucideShieldAlert,
      lucideX,
    }),
  ],
  templateUrl: './discovery.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Discovery {
  // Vars
  private readonly store = inject(DiscoveryStore);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly tabFilter = signal<DiscoveryTabFilter>('ALL');
  readonly searchInputValue = signal('');
  readonly searchQuery = signal('');
  readonly sourceFilter = signal<DiscoverySourceFilter>('ALL');
  readonly datasetFilter = signal<string>('ALL');

  // Derived
  readonly records = this.store.records;
  readonly datasets = this.store.datasets;
  readonly selectedRecord = this.store.selectedRecord;
  readonly selectedRecordId = this.store.selectedRecordId;
  readonly mapperNotice = this.store.mapperNotice;

  readonly datasetCount = this.store.datasetCount;
  readonly totalRecordsCount = this.store.totalRecordsCount;
  readonly flaggedCount = this.store.flaggedCount;
  readonly includedCount = this.store.includedCount;

  readonly headerSubtitle = computed(() => {
    const datasetNum = this.datasetCount();
    const recordNum = this.totalRecordsCount();
    const datasetLabel = datasetNum === 1 ? 'handed-off dataset' : 'handed-off datasets';
    const recordLabel = recordNum === 1 ? 'normalized record' : 'normalized records';
    return `${datasetNum} ${datasetLabel} · ${recordNum} ${recordLabel} ready for triage.`;
  });

  readonly filteredRecords = computed(() => {
    const tab = this.tabFilter();
    const query = this.searchQuery().trim().toLowerCase();
    const source = this.sourceFilter();
    const dataset = this.datasetFilter();

    return this.records().filter((record) => {
      if (tab === 'FLAGGED' && record.flags.length === 0) return false;
      if (tab === 'INCLUDED' && record.triageStatus !== 'INCLUDED') return false;
      if (tab === 'EXCLUDED' && record.triageStatus !== 'EXCLUDED') return false;
      if (source !== 'ALL' && record.source !== source) return false;
      if (dataset !== 'ALL' && record.jobId !== dataset) return false;
      if (!query) return true;

      return (
        record.id.toLowerCase().includes(query) ||
        record.jobId.toLowerCase().includes(query) ||
        record.fileName.toLowerCase().includes(query) ||
        record.custodian.toLowerCase().includes(query) ||
        record.normalizedText.toLowerCase().includes(query)
      );
    });
  });

  readonly selectedIndex = computed(() => {
    const id = this.selectedRecordId();
    if (!id) return -1;
    return this.filteredRecords().findIndex((record) => record.id === id);
  });

  readonly canPrevious = computed(() => this.selectedIndex() > 0);
  readonly canNext = computed(() => {
    const index = this.selectedIndex();
    return index >= 0 && index < this.filteredRecords().length - 1;
  });

  readonly positionLabel = computed(() => {
    const index = this.selectedIndex();
    const total = this.filteredRecords().length;
    if (index < 0 || total === 0) return '';
    return `${index + 1} of ${total}`;
  });

  constructor() {
    this.searchInput$
      .pipe(debounceTime(250), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchQuery.set(value));

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const jobId = params.get('jobId');
        if (jobId && this.datasets().some((dataset) => dataset.jobId === jobId)) {
          this.datasetFilter.set(jobId);
        } else if (!jobId) {
          this.datasetFilter.set('ALL');
        }
      });
  }

  // Handlers
  setTabFilter(value: DiscoveryTabFilter): void {
    this.tabFilter.set(value);
  }

  onSearchChange(value: string): void {
    this.searchInputValue.set(value);
    this.searchInput$.next(value);
  }

  setSourceFilter(value: DiscoverySourceFilter): void {
    this.sourceFilter.set(value);
  }

  setDatasetFilter(value: string): void {
    this.datasetFilter.set(value);
  }

  clearFilters(): void {
    this.tabFilter.set('ALL');
    this.searchInputValue.set('');
    this.searchQuery.set('');
    this.sourceFilter.set('ALL');
    this.datasetFilter.set('ALL');
  }

  inspectRecord(recordId: string): void {
    this.store.selectRecord(recordId);
  }

  closeInspectionSheet(): void {
    this.store.selectRecord(null);
  }

  onTriageChange(event: TriageChangeEvent): void {
    this.store.setTriageStatus(event.recordId, event.status);
  }

  goToPreviousRecord(): void {
    const index = this.selectedIndex();
    if (index > 0) {
      this.store.selectRecord(this.filteredRecords()[index - 1].id);
    }
  }

  goToNextRecord(): void {
    const index = this.selectedIndex();
    const list = this.filteredRecords();
    if (index >= 0 && index < list.length - 1) {
      this.store.selectRecord(list[index + 1].id);
    }
  }

  exportFilteredCsv(): void {
    this.store.exportFilteredCsv(this.filteredRecords());
  }

  sendToSchemaMapper(): void {
    this.store.sendToSchemaMapper();
  }

  dismissMapperNotice(): void {
    this.store.clearMapperNotice();
  }
}
