/*
   Export Data

   Static option definitions for formats, Concordance .dat columns, grouping
   modes, attachment rules, and seeded Extraction History jobs.
*/

import {
  AttachmentRule,
  ConversationGrouping,
  DatColumnKey,
  ExportFormat,
  ExportOption,
  ExtractionJob,
} from '@app/core/models/export.models';

// Helpers
function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

// Option Lists
export const EXPORT_FORMAT_OPTIONS: readonly ExportOption<ExportFormat>[] = [
  {
    value: 'RSMF',
    label: 'RSMF (JSON Package)',
    description: 'Structured conversation and File-Triplet JSON bundle.',
  },
  {
    value: 'DAT',
    label: '.dat Overlay',
    description: 'Concordance-style delimited metadata load file.',
  },
  {
    value: 'SUMMARY',
    label: 'Summary',
    description: 'Printable HTML/PDF report via browser print dialog.',
  },
];

export const DAT_COLUMN_OPTIONS: readonly ExportOption<DatColumnKey>[] = [
  { value: 'BEGDOC', label: 'BEGDOC' },
  { value: 'CUSTODIAN', label: 'CUSTODIAN' },
  { value: 'SOURCE', label: 'SOURCE' },
  { value: 'SHA256', label: 'SHA256' },
  { value: 'CREATED_AT', label: 'CREATED_AT' },
  { value: 'STATUS', label: 'STATUS' },
];

export const CONVERSATION_GROUPING_OPTIONS: readonly ExportOption<ConversationGrouping>[] = [
  { value: 'day', label: 'Day Conversation' },
  { value: 'weekly', label: 'Weekly Conversation' },
  { value: 'full', label: 'Full Conversation' },
  { value: 'single', label: 'Single Messages' },
];

export const ATTACHMENT_RULE_OPTIONS: readonly ExportOption<AttachmentRule>[] = [
  { value: 'ANY', label: 'Any Attachments' },
  { value: 'WITH_ATTACHMENTS', label: 'With Attachments Only' },
  { value: 'WITHOUT_ATTACHMENTS', label: 'Without Attachments' },
];

// Seed History Jobs
export const SEED_EXTRACTION_JOBS: readonly ExtractionJob[] = [
  {
    id: 'EXT-103',
    subsetName: 'Harbor Tower Phase II Review',
    matterRef: 'Acme Corp v. Horizon',
    formats: ['RSMF', 'DAT'],
    datColumns: ['BEGDOC', 'CUSTODIAN', 'SOURCE', 'SHA256', 'CREATED_AT', 'STATUS'],
    grouping: 'day',
    attachmentRule: 'ANY',
    excludeZeroByte: true,
    discoveryCount: 5,
    constructionCount: 3,
    estimatedSizeKb: 158,
    status: 'COMPLETED',
    createdAt: hoursAgo(3),
  },
  {
    id: 'EXT-102',
    subsetName: 'Initial RFI Counsel Review',
    matterRef: 'Acme Corp v. Horizon',
    formats: ['DAT', 'SUMMARY'],
    datColumns: ['BEGDOC', 'CUSTODIAN', 'SOURCE', 'SHA256', 'CREATED_AT'],
    grouping: 'full',
    attachmentRule: 'WITH_ATTACHMENTS',
    excludeZeroByte: true,
    discoveryCount: 18,
    constructionCount: 4,
    estimatedSizeKb: 110,
    status: 'COMPLETED',
    createdAt: hoursAgo(28),
  },
  {
    id: 'EXT-101',
    subsetName: 'Baseline Schedule & CO Bundle',
    matterRef: 'Acme Corp v. Horizon',
    formats: ['RSMF'],
    grouping: 'weekly',
    attachmentRule: 'ANY',
    excludeZeroByte: true,
    discoveryCount: 2,
    constructionCount: 2,
    estimatedSizeKb: 72,
    status: 'COMPLETED',
    createdAt: hoursAgo(54),
  },
];
