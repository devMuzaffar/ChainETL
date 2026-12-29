/*
   Job Inspection Sheet

   Right-hand Spartan drawer displaying job metadata, copyable SHA-256 custody
   hashes, retry controls, and the live 9-stage vertical pipeline trace.
*/

import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideCopy,
  lucideMinus,
  lucideRotateCcw,
  lucideShieldCheck,
  lucideX,
} from '@ng-icons/lucide';
import { IngestJob } from '@app/core/models/ingest.models';
import {
  SOURCE_LABELS,
  formatBytes,
  formatDuration,
  formatRelativeTime,
} from '@app/core/utils/ingest.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

@Component({
  selector: 'app-job-inspection-sheet',
  imports: [
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmSeparatorImports,
    HlmSheetImports,
    HlmSpinnerImports,
  ],
  providers: [
    provideIcons({
      lucideCheck,
      lucideCopy,
      lucideMinus,
      lucideRotateCcw,
      lucideShieldCheck,
      lucideX,
    }),
  ],
  templateUrl: './job-inspection-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobInspectionSheet {
  // Vars
  readonly job = input<IngestJob | null>(null);
  readonly closed = output<void>();
  readonly retryRequested = output<string>();
  readonly proceedRequested = output<IngestJob>();

  readonly copiedField = signal<'file' | 'body' | null>(null);

  // Derived
  readonly sheetState = computed<'open' | 'closed'>(() => (this.job() ? 'open' : 'closed'));
  readonly sourceLabel = computed(() => {
    const current = this.job();
    return current ? SOURCE_LABELS[current.source] : '';
  });
  readonly formattedSize = computed(() => {
    const current = this.job();
    return current ? formatBytes(current.sizeBytes) : '';
  });
  readonly createdRelative = computed(() => {
    const current = this.job();
    return current ? formatRelativeTime(current.createdAt) : '';
  });
  readonly bodyHashDisplay = computed(() => {
    const current = this.job();
    if (!current) return '';
    if (current.bodyHash) return current.bodyHash;
    if (current.dedupeOutcome === 'FILE_DUPE') return 'Skipped (File Dupe)';
    return 'Pending...';
  });

  // Handlers
  onStateChanged(state: 'open' | 'closed'): void {
    if (state === 'closed' && this.job() !== null) {
      this.copiedField.set(null);
      this.closed.emit();
    }
  }

  onRetry(): void {
    const current = this.job();
    if (current && current.status === 'FAILED') {
      this.retryRequested.emit(current.id);
    }
  }

  onProceed(): void {
    const current = this.job();
    if (current && current.readyForDiscovery) {
      this.proceedRequested.emit(current);
    }
  }

  async copyHash(field: 'file' | 'body', value: string | null): Promise<void> {
    if (!value) return;
    try {
      await globalThis.navigator?.clipboard?.writeText(value);
      this.copiedField.set(field);
      setTimeout(() => {
        if (this.copiedField() === field) {
          this.copiedField.set(null);
        }
      }, 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  // Helpers
  stepDuration(durationMs?: number): string {
    return formatDuration(durationMs);
  }

  statusBadgeClass(status: IngestJob['status']): string {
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
