/*
   Export Summary Card

   Sticky right-hand card displaying live queued record counts, active export
   formats, conversation grouping rule, attachment handling, and estimated size.
*/

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import {
  AttachmentRule,
  ConversationGrouping,
  ExportFormat,
} from '@app/core/models/export.models';
import {
  attachmentRuleLabel,
  exportFormatLabel,
  groupingLabel,
} from '@app/core/utils/export.utils';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';

@Component({
  selector: 'app-export-summary-card',
  imports: [AppCard, HlmBadgeImports, HlmSeparatorImports],
  templateUrl: './export-summary-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block lg:sticky lg:top-4',
  },
})
export class ExportSummaryCard {
  // Vars
  readonly subsetName = input.required<string>();
  readonly matterRef = input.required<string>();
  readonly discoveryCount = input.required<number>();
  readonly constructionCount = input.required<number>();
  readonly formats = input.required<readonly ExportFormat[]>();
  readonly grouping = input.required<ConversationGrouping>();
  readonly attachmentRule = input.required<AttachmentRule>();
  readonly excludeZeroByte = input.required<boolean>();
  readonly estimatedSizeKb = input.required<number>();

  // Derived
  readonly totalCount = computed(() => this.discoveryCount() + this.constructionCount());
  readonly activeGroupingLabel = computed(() => groupingLabel(this.grouping()));
  readonly activeAttachmentLabel = computed(() => attachmentRuleLabel(this.attachmentRule()));

  // Helpers
  formatLabel(format: ExportFormat): string {
    return exportFormatLabel(format);
  }
}
