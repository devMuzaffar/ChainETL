/*
   Export

   Extraction Wizard screen packaging live Discovery and Construction queues
   into .dat overlays, RSMF JSON bundles, or printable summaries, scaffolded
   around the MANUAL_ONLY export-wizard.form.ts contract.
*/

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { startWith } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideArrowRight,
  lucideCheck,
  lucideDownload,
  lucideInfo,
  lucideX,
} from '@ng-icons/lucide';
import { PageHeader } from '@app/components/dashboard/page-header/page-header';
import {
  AttachmentRule,
  ConversationGrouping,
  DatColumnKey,
  ExportFormat,
  ExtractionJob,
} from '@app/core/models/export.models';
import { ExportStore } from '@app/core/stores/export.store';
import {
  attachmentRuleLabel,
  buildOutputPreview,
  estimatePackageSizeKb,
  exportFormatLabel,
  filterDiscoveryByAttachmentRule,
  groupingLabel,
} from '@app/core/utils/export.utils';
import { ExportHistoryTable } from '@app/pages/dashboard/export/components/export-history-table/export-history-table';
import { ExportSummaryCard } from '@app/pages/dashboard/export/components/export-summary-card/export-summary-card';
import {
  ATTACHMENT_RULE_OPTIONS,
  CONVERSATION_GROUPING_OPTIONS,
  DAT_COLUMN_OPTIONS,
  EXPORT_FORMAT_OPTIONS,
} from '@app/pages/dashboard/export/data/export.data';
import {
  ExportWizardStep,
  createExportWizardForm,
  isExportWizardStepValid,
} from '@app/pages/dashboard/export/export-wizard.form';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmRadioGroupImports } from '@spartan-ng/helm/radio-group';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';

// Constants
const WIZARD_STEPS: readonly { readonly step: ExportWizardStep; readonly label: string }[] = [
  { step: 1, label: 'Subset & Format' },
  { step: 2, label: 'Packaging Rules' },
  { step: 3, label: 'Review & Generate' },
];

@Component({
  selector: 'app-export',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgIcon,
    PageHeader,
    ExportSummaryCard,
    ExportHistoryTable,
    HlmAlertImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmInputImports,
    HlmLabelImports,
    HlmRadioGroupImports,
    HlmSelectImports,
    HlmSeparatorImports,
    HlmSpinnerImports,
    HlmTextareaImports,
  ],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideArrowRight,
      lucideCheck,
      lucideDownload,
      lucideInfo,
      lucideX,
    }),
  ],
  templateUrl: './export.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExportPage {
  // Vars
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(ExportStore);

  readonly wizardSteps = WIZARD_STEPS;
  readonly formatOptions = EXPORT_FORMAT_OPTIONS;
  readonly datColumnOptions = DAT_COLUMN_OPTIONS;
  readonly groupingOptions = CONVERSATION_GROUPING_OPTIONS;
  readonly attachmentRuleOptions = ATTACHMENT_RULE_OPTIONS;

  readonly form = createExportWizardForm(this.fb);
  readonly currentStep = signal<ExportWizardStep>(1);

  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(startWith(this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  readonly attachmentItemToString = (rule: AttachmentRule): string =>
    this.attachmentRuleOptions.find((option) => option.value === rule)?.label ?? rule;

  // Derived
  readonly jobs = this.store.jobs;
  readonly isGenerating = this.store.isGenerating;
  readonly lastStatusMessage = this.store.lastStatusMessage;
  readonly discoveryCount = this.store.discoveryCount;
  readonly constructionCount = this.store.constructionCount;
  readonly totalQueuedCount = this.store.totalQueuedCount;

  readonly liveForm = computed(() => {
    const value = this.formValue();
    return {
      subsetName: value.subsetName ?? '',
      matterRef: value.matterRef ?? '',
      description: value.description ?? '',
      formats: value.formats ?? [],
      datColumns: value.datColumns ?? [],
      grouping: value.grouping ?? 'day',
      attachmentRule: value.attachmentRule ?? 'ANY',
      excludeZeroByte: value.excludeZeroByte ?? true,
    };
  });

  readonly filteredDiscoveryRecords = computed(() =>
    filterDiscoveryByAttachmentRule(
      this.store.includedDiscoveryRecords(),
      this.liveForm().attachmentRule,
    ),
  );

  readonly hasDatFormat = computed(() => this.liveForm().formats.includes('DAT'));

  readonly estimatedSizeKb = computed(() => {
    const current = this.liveForm();
    return estimatePackageSizeKb(
      this.filteredDiscoveryRecords().length,
      this.constructionCount(),
      current.formats,
      current.grouping,
    );
  });

  readonly previewText = computed(() => {
    const current = this.liveForm();
    return buildOutputPreview({
      formats: current.formats,
      datColumns: current.datColumns,
      grouping: current.grouping,
      attachmentRule: current.attachmentRule,
      excludeZeroByte: current.excludeZeroByte,
      discoveryRecords: this.filteredDiscoveryRecords(),
      constructionRecords: this.store.exportedConstructionRecords(),
    });
  });

  readonly canAdvance = computed(() => {
    this.formValue();
    return isExportWizardStepValid(this.form, this.currentStep());
  });

  readonly activeGroupingLabel = computed(() => groupingLabel(this.liveForm().grouping));
  readonly activeAttachmentLabel = computed(() =>
    attachmentRuleLabel(this.liveForm().attachmentRule),
  );

  // Handlers
  goToStep(step: ExportWizardStep): void {
    this.currentStep.set(step);
  }

  previousStep(): void {
    const step = this.currentStep();
    if (step === 3) this.currentStep.set(2);
    else if (step === 2) this.currentStep.set(1);
  }

  nextStep(): void {
    if (!isExportWizardStepValid(this.form, this.currentStep())) return;
    const step = this.currentStep();
    if (step === 1) this.currentStep.set(2);
    else if (step === 2) this.currentStep.set(3);
  }

  isFormatSelected(format: ExportFormat): boolean {
    return this.liveForm().formats.includes(format);
  }

  toggleFormat(format: ExportFormat, checked: boolean): void {
    const current = this.form.controls.formats.getRawValue();
    const next = checked
      ? Array.from(new Set([...current, format]))
      : current.filter((item) => item !== format);
    this.form.controls.formats.setValue(next);
  }

  isDatColumnSelected(column: DatColumnKey): boolean {
    return this.liveForm().datColumns.includes(column);
  }

  toggleDatColumn(column: DatColumnKey, checked: boolean): void {
    const current = this.form.controls.datColumns.getRawValue();
    const next = checked
      ? Array.from(new Set([...current, column]))
      : current.filter((item) => item !== column);
    this.form.controls.datColumns.setValue(next);
  }

  onGroupingChange(value: ConversationGrouping | null | undefined): void {
    if (value) {
      this.form.controls.grouping.setValue(value);
    }
  }

  onAttachmentRuleChange(value: AttachmentRule | AttachmentRule[] | null | undefined): void {
    if (typeof value === 'string') {
      this.form.controls.attachmentRule.setValue(value);
    }
  }

  onExcludeZeroByteChange(checked: boolean): void {
    this.form.controls.excludeZeroByte.setValue(checked);
  }

  async generateAndDownload(): Promise<void> {
    const raw = this.form.getRawValue();
    await this.store.generateAndDownload(raw);
  }

  redownloadJob(job: ExtractionJob): void {
    this.store.redownloadJob(job);
  }

  dismissStatusMessage(): void {
    this.store.clearStatusMessage();
  }

  // Helpers
  formatLabel(format: ExportFormat): string {
    return exportFormatLabel(format);
  }
}
