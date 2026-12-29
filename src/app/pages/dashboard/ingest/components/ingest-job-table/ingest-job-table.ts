/*
   Ingest Job Table

   Displays the active ingestion pipeline table inside `<app-card>` with
   separate job and file columns, source brand marks, progress percentages,
   dedupe and status badges, tooltips, and empty state.
*/

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideEye,
  lucideInbox,
  lucideRotateCcw,
} from '@ng-icons/lucide';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import {
  DedupeOutcome,
  IngestJob,
  IngestJobStatus,
  IngestSource,
} from '@app/core/models/ingest.models';
import {
  SOURCE_LABELS,
  countFinishedSteps,
  formatRelativeTime,
  getProgressPercent,
  getStageLabel,
} from '@app/core/utils/ingest.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';

@Component({
  selector: 'app-ingest-job-table',
  imports: [
    NgIcon,
    AppCard,
    HlmBadgeImports,
    HlmButtonImports,
    HlmEmptyImports,
    HlmProgressImports,
    HlmTableImports,
    HlmTooltipImports,
  ],
  providers: [
    provideIcons({
      lucideArrowRight,
      lucideEye,
      lucideInbox,
      lucideRotateCcw,
    }),
  ],
  templateUrl: './ingest-job-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class IngestJobTable {
  // Vars
  readonly jobs = input.required<readonly IngestJob[]>();
  readonly selectedJobId = input<string | null>(null);

  readonly inspectRequested = output<string>();
  readonly retryRequested = output<string>();
  readonly proceedRequested = output<IngestJob>();
  readonly clearFiltersRequested = output<void>();

  // Handlers
  onRetry(jobId: string, event: Event): void {
    event.stopPropagation();
    this.retryRequested.emit(jobId);
  }

  onProceed(job: IngestJob, event: Event): void {
    event.stopPropagation();
    this.proceedRequested.emit(job);
  }

  // Helpers
  sourceLabel(source: IngestSource): string {
    return SOURCE_LABELS[source];
  }

  completedSteps(job: IngestJob): number {
    return countFinishedSteps(job.steps);
  }

  progressPercent(job: IngestJob): number {
    return getProgressPercent(job.steps);
  }

  currentStageLabel(job: IngestJob): string {
    return getStageLabel(job.currentStage);
  }

  relativeTime(isoDate: string): string {
    return formatRelativeTime(isoDate);
  }

  dedupeBadgeClass(outcome: DedupeOutcome): string {
    switch (outcome) {
      case 'FILE_DUPE':
        return 'border-status-amber/25 bg-status-amber-soft text-status-amber';
      case 'BODY_DUPE':
        return 'border-status-orange/25 bg-status-orange-soft text-status-orange';
      case 'UNIQUE':
        return 'border-border bg-card text-foreground';
      case 'PENDING':
        return 'border-border bg-muted text-muted-foreground';
    }
  }

  statusBadgeClass(status: IngestJobStatus): string {
    switch (status) {
      case 'COMPLETED':
        return 'border-brand-accent/30 bg-brand-accent/12 text-brand-accent';
      case 'PROCESSING':
        return 'border-border bg-secondary text-foreground';
      case 'PENDING':
        return 'border-border bg-muted text-muted-foreground';
      case 'FAILED':
        return '';
    }
  }
}
