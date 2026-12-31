/*
   Construction Triplet Inspector

   Fixed-height right detail pane displaying the selected record header and
   three scrollable Spartan tabs covering Parent metadata and drawings, Child
   readable content and approval trail, and Preserved JSON with live SHA-256.
*/

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertTriangle,
  lucideCheck,
  lucideCopy,
  lucideFileText,
  lucideRefreshCw,
  lucideRotateCcw,
  lucideShield,
  lucideShieldAlert,
  lucideShieldCheck,
} from '@ng-icons/lucide';
import {
  ApprovalStage,
  ConstructionRecord,
  ConstructionSource,
  IntegrityStatus,
  WorkflowStatus,
} from '@app/core/models/construction.models';
import {
  approvalDotClass,
  formatConstructionDate,
  formatConstructionDateTime,
  formatRawPayloadJson,
  integrityBadgeClass,
  sourceBadgeClass,
  workflowBadgeClass,
} from '@app/core/utils/construction.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';

// Constants
const COPY_FEEDBACK_MS = 1800;

@Component({
  selector: 'app-construction-triplet-inspector',
  imports: [
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmSeparatorImports,
    HlmTableImports,
    HlmTabsImports,
  ],
  providers: [
    provideIcons({
      lucideAlertTriangle,
      lucideCheck,
      lucideCopy,
      lucideFileText,
      lucideRefreshCw,
      lucideRotateCcw,
      lucideShield,
      lucideShieldAlert,
      lucideShieldCheck,
    }),
  ],
  templateUrl: './construction-triplet-inspector.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ConstructionTripletInspector {
  // Vars
  private readonly destroyRef = inject(DestroyRef);
  private hashCopyTimer: ReturnType<typeof setTimeout> | null = null;
  private jsonCopyTimer: ReturnType<typeof setTimeout> | null = null;

  readonly record = input<ConstructionRecord | null>(null);

  readonly exportToggled = output<string>();
  readonly verifyIntegrityRequested = output<string>();
  readonly toggleTamperRequested = output<string>();

  readonly storedHashCopied = signal(false);
  readonly jsonCopied = signal(false);

  // Derived
  readonly formattedPayloadJson = computed(() => {
    const current = this.record();
    return current ? formatRawPayloadJson(current.preserved.rawPayload) : '';
  });

  readonly integrityIcon = computed(() => {
    const status = this.record()?.preserved.integrityStatus ?? 'UNCHECKED';
    if (status === 'VERIFIED') return 'lucideShieldCheck';
    if (status === 'MISMATCH') return 'lucideShieldAlert';
    return 'lucideShield';
  });

  constructor() {
    effect(() => {
      // Track active record ID so copy indicators reset when switching records.
      this.record()?.id;
      if (this.hashCopyTimer) clearTimeout(this.hashCopyTimer);
      if (this.jsonCopyTimer) clearTimeout(this.jsonCopyTimer);
      this.storedHashCopied.set(false);
      this.jsonCopied.set(false);
    });

    this.destroyRef.onDestroy(() => {
      if (this.hashCopyTimer) clearTimeout(this.hashCopyTimer);
      if (this.jsonCopyTimer) clearTimeout(this.jsonCopyTimer);
    });
  }

  // Handlers
  async copyStoredHash(): Promise<void> {
    const hash = this.record()?.preserved.storedSha256;
    if (!hash) return;
    await this.writeClipboard(hash);
    this.storedHashCopied.set(true);
    if (this.hashCopyTimer) clearTimeout(this.hashCopyTimer);
    this.hashCopyTimer = setTimeout(() => this.storedHashCopied.set(false), COPY_FEEDBACK_MS);
  }

  async copyRawJson(): Promise<void> {
    const json = this.formattedPayloadJson();
    if (!json) return;
    await this.writeClipboard(json);
    this.jsonCopied.set(true);
    if (this.jsonCopyTimer) clearTimeout(this.jsonCopyTimer);
    this.jsonCopyTimer = setTimeout(() => this.jsonCopied.set(false), COPY_FEEDBACK_MS);
  }

  // Helpers
  getSourceBadgeClass(source: ConstructionSource): string {
    return sourceBadgeClass(source);
  }

  getWorkflowBadgeClass(status: WorkflowStatus): string {
    return workflowBadgeClass(status);
  }

  getIntegrityBadgeClass(status: IntegrityStatus): string {
    return integrityBadgeClass(status);
  }

  getApprovalDotClass(stage: ApprovalStage): string {
    return approvalDotClass(stage);
  }

  formatDate(isoDate: string): string {
    return formatConstructionDate(isoDate);
  }

  formatDateTime(isoDate: string): string {
    return formatConstructionDateTime(isoDate);
  }

  private async writeClipboard(text: string): Promise<void> {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted browser contexts
    }
  }
}
