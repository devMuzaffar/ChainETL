/*
   Record Inspection Sheet

   Source-aware Spartan review drawer displaying threaded chat timelines for
   WhatsApp/Slack or structured fields for Procore/CSV, safe inline risk-phrase
   highlighting, deduplicated metadata, custody provenance, and quick triage.
*/

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBan,
  lucideCheck,
  lucideChevronLeft,
  lucideChevronRight,
  lucideCopy,
  lucidePaperclip,
  lucideShieldCheck,
} from '@ng-icons/lucide';
import {
  DiscoveryFlagType,
  DiscoveryRecord,
  HighlightedSegment,
  TriageStatus,
} from '@app/core/models/discovery.models';
import {
  flagLabel,
  formatTotalAttachmentSize,
  splitTextWithFlags,
  truncateHash,
} from '@app/core/utils/discovery.utils';
import { SOURCE_LABELS } from '@app/core/utils/ingest.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';

// Types
export interface SheetTriageEvent {
  readonly recordId: string;
  readonly status: TriageStatus;
}

@Component({
  selector: 'app-record-inspection-sheet',
  imports: [
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmSeparatorImports,
    HlmSheetImports,
    HlmTabsImports,
  ],
  providers: [
    provideIcons({
      lucideBan,
      lucideCheck,
      lucideChevronLeft,
      lucideChevronRight,
      lucideCopy,
      lucidePaperclip,
      lucideShieldCheck,
    }),
  ],
  templateUrl: './record-inspection-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordInspectionSheet {
  // Vars
  readonly record = input<DiscoveryRecord | null>(null);
  readonly canPrevious = input<boolean>(false);
  readonly canNext = input<boolean>(false);
  readonly positionLabel = input<string>('');

  readonly closed = output<void>();
  readonly triageChanged = output<SheetTriageEvent>();
  readonly previousRequested = output<void>();
  readonly nextRequested = output<void>();

  readonly hashCopied = signal(false);
  private readonly chatScrollContainer = viewChild<ElementRef<HTMLElement>>('chatScrollContainer');

  // Derived
  readonly sheetState = computed<'open' | 'closed'>(() => (this.record() ? 'open' : 'closed'));

  readonly isChatSource = computed(() => {
    const source = this.record()?.source;
    return source === 'WHATSAPP' || source === 'SLACK';
  });

  readonly headerTitle = computed(() => {
    const current = this.record();
    if (!current) return '';
    return this.isChatSource() ? current.threadTitle : current.fileName;
  });

  readonly primaryTabLabel = computed(() => (this.isChatSource() ? 'Conversation' : 'Content'));

  readonly sourceLabel = computed(() => {
    const current = this.record();
    return current ? SOURCE_LABELS[current.source] : '';
  });

  readonly headerSubtitle = computed(() => {
    const current = this.record();
    if (!current) return '';
    const participantCount = current.participants.length;
    const participantWord = participantCount === 1 ? 'participant' : 'participants';
    if (this.isChatSource()) {
      const msgWord = current.messageCount === 1 ? 'message' : 'messages';
      return `${current.id} · ${this.sourceLabel()} · ${participantCount} ${participantWord} · ${current.messageCount} ${msgWord}`;
    }
    const attCount = current.attachments.length;
    const attWord = attCount === 1 ? 'attachment' : 'attachments';
    return `${current.id} · ${this.sourceLabel()} · ${attCount} ${attWord}`;
  });

  readonly truncatedBodyHash = computed(() => {
    const current = this.record();
    return current ? truncateHash(current.bodyHash, 14, 10) : '—';
  });

  readonly attachmentSummary = computed(() => {
    const current = this.record();
    if (!current || current.attachments.length === 0) return '0 files';
    const word = current.attachments.length === 1 ? 'file' : 'files';
    return `${current.attachments.length} ${word} (${formatTotalAttachmentSize(current.attachments)})`;
  });

  readonly participantsSummary = computed(() => {
    const current = this.record();
    if (!current) return '';
    return `${current.participants.length} — ${current.participants.join(', ')}`;
  });

  readonly contentSegments = computed<HighlightedSegment[]>(() => {
    const current = this.record();
    if (!current) return [];
    return splitTextWithFlags(current.normalizedText, current.flags);
  });

  constructor() {
    effect(() => {
      const current = this.record();
      if (!current || !this.isChatSource()) return;

      queueMicrotask(() => {
        const container = this.chatScrollContainer()?.nativeElement;
        const flaggedEl = container?.querySelector<HTMLElement>('[data-flagged="true"]');
        flaggedEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  // Handlers
  onStateChanged(state: 'open' | 'closed'): void {
    if (state === 'closed' && this.record() !== null) {
      this.hashCopied.set(false);
      this.closed.emit();
    }
  }

  setTriage(target: 'INCLUDED' | 'EXCLUDED'): void {
    const current = this.record();
    if (!current) return;
    const nextStatus: TriageStatus = current.triageStatus === target ? 'UNREVIEWED' : target;
    this.triageChanged.emit({ recordId: current.id, status: nextStatus });
  }

  async copyBodyHash(): Promise<void> {
    const hash = this.record()?.bodyHash;
    if (!hash) return;
    try {
      await globalThis.navigator?.clipboard?.writeText(hash);
      this.hashCopied.set(true);
      setTimeout(() => this.hashCopied.set(false), 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  // Helpers
  highlightSegments(text: string): HighlightedSegment[] {
    const flags = this.record()?.flags ?? [];
    return splitTextWithFlags(text, flags);
  }

  highlightClass(flagType: DiscoveryFlagType): string {
    switch (flagType) {
      case 'PRIVILEGE':
        return 'bg-destructive/15 text-destructive rounded px-1 py-0.5 font-medium';
      case 'PII':
        return 'bg-status-amber-soft text-status-amber rounded px-1 py-0.5 font-medium';
      case 'FINANCIAL':
        return 'bg-status-blue-soft text-status-blue rounded px-1 py-0.5 font-medium';
    }
  }

  displayFlagLabel(type: DiscoveryFlagType): string {
    return flagLabel(type);
  }

  confidencePercent(confidence: number): number {
    return Math.round(confidence * 100);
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
}
