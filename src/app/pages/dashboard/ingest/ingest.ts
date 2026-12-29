/*
   Ingest

   Main ChainETL ingestion queue screen coordinating KPI cards, debounced
   search and filter state, the live job table, inspection drawer, and upload
   or demo connector dialog on the 12-column dashboard grid.
*/

import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideActivity,
  lucideAlertCircle,
  lucideCopy,
  lucideFileDiff,
  lucidePlus,
  lucideX,
} from '@ng-icons/lucide';
import { PageHeader } from '@app/components/dashboard/page-header/page-header';
import { IngestJob } from '@app/core/models/ingest.models';
import { IngestStore } from '@app/core/stores/ingest.store';
import { exportJobsToCsv } from '@app/core/utils/ingest.utils';
import {
  DemoPullEvent,
  IngestDataDialog,
} from '@app/pages/dashboard/ingest/components/ingest-data-dialog/ingest-data-dialog';
import { IngestFilterBar } from '@app/pages/dashboard/ingest/components/ingest-filter-bar/ingest-filter-bar';
import { IngestJobTable } from '@app/pages/dashboard/ingest/components/ingest-job-table/ingest-job-table';
import { IngestKpiCard } from '@app/pages/dashboard/ingest/components/ingest-kpi-card/ingest-kpi-card';
import { JobInspectionSheet } from '@app/pages/dashboard/ingest/components/job-inspection-sheet/job-inspection-sheet';
import { SourceFilter, StatusFilter } from '@app/pages/dashboard/ingest/data/ingest.data';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-ingest',
  imports: [
    NgIcon,
    PageHeader,
    IngestKpiCard,
    IngestFilterBar,
    IngestJobTable,
    JobInspectionSheet,
    IngestDataDialog,
    HlmAlertImports,
    HlmButtonImports,
  ],
  providers: [
    provideIcons({
      lucideActivity,
      lucideAlertCircle,
      lucideCopy,
      lucideFileDiff,
      lucidePlus,
      lucideX,
    }),
  ],
  templateUrl: './ingest.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ingest {
  // Vars
  private readonly store = inject(IngestStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly searchInputValue = signal('');
  readonly searchQuery = signal('');
  readonly sourceFilter = signal<SourceFilter>('ALL');
  readonly statusFilter = signal<StatusFilter>('ALL');
  readonly ingestDialogOpen = signal(false);

  // Derived
  readonly jobs = this.store.jobs;
  readonly selectedJob = this.store.selectedJob;
  readonly selectedJobId = this.store.selectedJobId;
  readonly isRefreshing = this.store.isRefreshing;
  readonly discoveryNotice = this.store.discoveryNotice;

  readonly inQueueCount = this.store.inQueueCount;
  readonly failedCount = this.store.failedCount;
  readonly fileDupeCount = this.store.fileDupeCount;
  readonly bodyDupeCount = this.store.bodyDupeCount;
  readonly totalCount = this.store.totalCount;

  readonly totalJobsSubtitle = computed(() => {
    const total = this.totalCount();
    const label = total === 1 ? 'total ingestion job' : 'total ingestion jobs';
    return `${total} ${label} · Local simulated queue with real browser SHA-256 hashing.`;
  });

  readonly filteredJobs = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const source = this.sourceFilter();
    const status = this.statusFilter();

    return this.jobs().filter((job) => {
      if (source !== 'ALL' && job.source !== source) return false;
      if (status !== 'ALL' && job.status !== status) return false;
      if (!query) return true;

      return (
        job.id.toLowerCase().includes(query) ||
        job.fileName.toLowerCase().includes(query) ||
        job.source.toLowerCase().includes(query) ||
        (job.fileHash?.toLowerCase().includes(query) ?? false) ||
        (job.bodyHash?.toLowerCase().includes(query) ?? false)
      );
    });
  });

  constructor() {
    this.searchInput$
      .pipe(debounceTime(250), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchQuery.set(value));
  }

  // Handlers
  onSearchChange(value: string): void {
    this.searchInputValue.set(value);
    this.searchInput$.next(value);
  }

  setSourceFilter(value: SourceFilter): void {
    this.sourceFilter.set(value);
  }

  setStatusFilter(value: StatusFilter): void {
    this.statusFilter.set(value);
  }

  clearFilters(): void {
    this.searchInputValue.set('');
    this.searchQuery.set('');
    this.sourceFilter.set('ALL');
    this.statusFilter.set('ALL');
  }

  openIngestDialog(): void {
    this.ingestDialogOpen.set(true);
  }

  closeIngestDialog(): void {
    this.ingestDialogOpen.set(false);
  }

  onFileSubmitted(file: File): void {
    void this.store.ingestRealFile(file);
  }

  onDemoPullRequested(event: DemoPullEvent): void {
    this.store.enqueueDemoJob(event.source, event.options);
  }

  inspectJob(jobId: string): void {
    this.store.selectJob(jobId);
  }

  closeInspectionSheet(): void {
    this.store.selectJob(null);
  }

  retryJob(jobId: string): void {
    this.store.retryJob(jobId);
  }

  proceedJob(job: IngestJob): void {
    this.store.proceedToDiscovery(job);
  }

  dismissDiscoveryNotice(): void {
    this.store.clearDiscoveryNotice();
  }

  onRefresh(): void {
    void this.store.refreshQueue();
  }

  onExportCsv(): void {
    const csv = exportJobsToCsv(this.filteredJobs());
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chainetl-ingest-queue.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
