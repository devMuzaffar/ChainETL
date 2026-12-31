/*
   Export History Table

   Displays generated extraction packages inside `<app-card>` with subset
   name, format pills, item counts, status badge, timestamp, and re-download.
*/

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideInbox } from '@ng-icons/lucide';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import { ExportFormat, ExtractionJob, ExtractionJobStatus } from '@app/core/models/export.models';
import { exportFormatLabel } from '@app/core/utils/export.utils';
import { formatRelativeTime } from '@app/core/utils/ingest.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmTableImports } from '@spartan-ng/helm/table';

@Component({
  selector: 'app-export-history-table',
  imports: [
    NgIcon,
    AppCard,
    HlmBadgeImports,
    HlmButtonImports,
    HlmEmptyImports,
    HlmTableImports,
  ],
  providers: [provideIcons({ lucideDownload, lucideInbox })],
  templateUrl: './export-history-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ExportHistoryTable {
  // Vars
  readonly jobs = input.required<readonly ExtractionJob[]>();
  readonly redownloadRequested = output<ExtractionJob>();

  // Helpers
  formatLabel(format: ExportFormat): string {
    return exportFormatLabel(format);
  }

  statusBadgeClass(status: ExtractionJobStatus): string {
    switch (status) {
      case 'COMPLETED':
        return 'border-brand-accent/30 bg-brand-accent/12 text-brand-accent';
      case 'PROCESSING':
        return 'border-status-blue/25 bg-status-blue-soft text-status-blue';
      case 'FAILED':
        return '';
    }
  }

  relativeTime(isoDate: string): string {
    return formatRelativeTime(isoDate);
  }
}
