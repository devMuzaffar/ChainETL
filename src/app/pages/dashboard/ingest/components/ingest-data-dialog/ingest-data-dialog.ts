/*
   Ingest Data Dialog

   Spartan modal supporting real local file uploads (SHA-256 dual-hash pipeline)
   and one-click simulated connector pulls including a failure test trigger.
*/

import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertTriangle,
  lucideDatabase,
  lucideFileSpreadsheet,
  lucideMessageSquare,
  lucideUploadCloud,
} from '@ng-icons/lucide';
import { DemoJobOptions, IngestSource } from '@app/core/models/ingest.models';
import { formatBytes } from '@app/core/utils/ingest.utils';
import { DEMO_CONNECTOR_OPTIONS } from '@app/pages/dashboard/ingest/data/ingest.data';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';

// Types
export interface DemoPullEvent {
  readonly source: IngestSource;
  readonly options?: DemoJobOptions;
}

@Component({
  selector: 'app-ingest-data-dialog',
  imports: [NgIcon, HlmButtonImports, HlmDialogImports, HlmTabsImports],
  providers: [
    provideIcons({
      lucideAlertTriangle,
      lucideDatabase,
      lucideFileSpreadsheet,
      lucideMessageSquare,
      lucideUploadCloud,
    }),
  ],
  templateUrl: './ingest-data-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IngestDataDialog {
  // Vars
  readonly open = input.required<boolean>();
  readonly closed = output<void>();
  readonly fileSubmitted = output<File>();
  readonly demoPullRequested = output<DemoPullEvent>();

  readonly connectorOptions = DEMO_CONNECTOR_OPTIONS;
  readonly isDragging = signal(false);
  readonly selectedFile = signal<File | null>(null);

  // Derived
  readonly dialogState = computed<'open' | 'closed'>(() => (this.open() ? 'open' : 'closed'));
  readonly selectedFileSize = computed(() => {
    const file = this.selectedFile();
    return file ? formatBytes(file.size) : '';
  });

  // Handlers
  onStateChanged(state: 'open' | 'closed'): void {
    if (state === 'closed' && this.open()) {
      this.resetSelection();
      this.closed.emit();
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(): void {
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files.item(0) ?? null;
    if (file) {
      this.selectedFile.set(file);
    }
  }

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.item(0) ?? null;
    if (file) {
      this.selectedFile.set(file);
    }
  }

  submitFile(): void {
    const file = this.selectedFile();
    if (!file) return;
    this.fileSubmitted.emit(file);
    this.resetSelection();
    this.closed.emit();
  }

  triggerDemoPull(source: IngestSource, options?: DemoJobOptions): void {
    this.demoPullRequested.emit({ source, options });
    this.resetSelection();
    this.closed.emit();
  }

  // Helpers
  private resetSelection(): void {
    this.isDragging.set(false);
    this.selectedFile.set(null);
  }
}
