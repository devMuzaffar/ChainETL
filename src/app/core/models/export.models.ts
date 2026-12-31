/*
   Export Models

   TypeScript interfaces and unions for the Extraction Wizard formats,
   packaging rules, load-file columns, and generated extraction job history.
*/

// Types
export type ExportFormat = 'RSMF' | 'DAT' | 'SUMMARY';
export type ConversationGrouping = 'day' | 'weekly' | 'full' | 'single';
export type AttachmentRule = 'ANY' | 'WITH_ATTACHMENTS' | 'WITHOUT_ATTACHMENTS';
export type DatColumnKey = 'BEGDOC' | 'CUSTODIAN' | 'SOURCE' | 'SHA256' | 'CREATED_AT' | 'STATUS';
export type ExtractionJobStatus = 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface ExportOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
}

export interface ExtractionJob {
  readonly id: string;
  readonly subsetName: string;
  readonly matterRef: string;
  readonly description?: string;
  readonly formats: readonly ExportFormat[];
  readonly datColumns?: readonly DatColumnKey[];
  readonly grouping: ConversationGrouping;
  readonly attachmentRule?: AttachmentRule;
  readonly excludeZeroByte: boolean;
  readonly discoveryCount: number;
  readonly constructionCount: number;
  readonly estimatedSizeKb: number;
  readonly status: ExtractionJobStatus;
  readonly createdAt: string;
}
