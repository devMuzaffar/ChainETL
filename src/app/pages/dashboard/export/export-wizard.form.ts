/*
   Export Wizard Form

   MANUAL_ONLY: Reserved for manual implementation.
   TODO: Implement strongly typed NonNullableFormBuilder validation,
   step-level validation checks, and the "at least one format selected"
   custom validator here.
*/

import { AbstractControl, FormControl, FormGroup, NonNullableFormBuilder, ValidationErrors, ValidatorFn } from '@angular/forms';
import {
  AttachmentRule,
  ConversationGrouping,
  DatColumnKey,
  ExportFormat,
} from '@app/core/models/export.models';

// Types
export type ExportWizardStep = 1 | 2 | 3;

export interface ExportWizardFormValue {
  subsetName: string;
  matterRef: string;
  description: string;
  formats: ExportFormat[];
  datColumns: DatColumnKey[];
  grouping: ConversationGrouping;
  attachmentRule: AttachmentRule;
  excludeZeroByte: boolean;
}

export type ExportWizardForm = FormGroup<{
  subsetName: FormControl<string>;
  matterRef: FormControl<string>;
  description: FormControl<string>;
  formats: FormControl<ExportFormat[]>;
  datColumns: FormControl<DatColumnKey[]>;
  grouping: FormControl<ConversationGrouping>;
  attachmentRule: FormControl<AttachmentRule>;
  excludeZeroByte: FormControl<boolean>;
}>;

// Stubs (MANUAL_ONLY)
export function atLeastOneFormatValidator(): ValidatorFn {
  // TODO (MANUAL_ONLY): Return a validation error when no export format is selected.
  return (_control: AbstractControl): ValidationErrors | null => null;
}

export function createExportWizardForm(fb: NonNullableFormBuilder): ExportWizardForm {
  // TODO (MANUAL_ONLY): Attach required validators and atLeastOneFormatValidator.
  return fb.group({
    subsetName: fb.control(''),
    matterRef: fb.control('Acme Corp v. Horizon'),
    description: fb.control(''),
    formats: fb.control<ExportFormat[]>(['RSMF', 'DAT']),
    datColumns: fb.control<DatColumnKey[]>([
      'BEGDOC',
      'CUSTODIAN',
      'SOURCE',
      'SHA256',
      'CREATED_AT',
      'STATUS',
    ]),
    grouping: fb.control<ConversationGrouping>('day'),
    attachmentRule: fb.control<AttachmentRule>('ANY'),
    excludeZeroByte: fb.control(true),
  });
}

export function isExportWizardStepValid(
  _form: ExportWizardForm,
  _step: ExportWizardStep,
): boolean {
  // TODO (MANUAL_ONLY): Implement step-level validity checks for steps 1, 2, and 3.
  return true;
}
