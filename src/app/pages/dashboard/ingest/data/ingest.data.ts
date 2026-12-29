/*
   Ingest Data

   Static filter options, demo connector definitions, synthetic demo filenames,
   and seeded ingestion jobs kept separate from UI components and store logic.
*/

import { IngestJob, IngestJobStatus, IngestSource } from '@app/core/models/ingest.models';

// Types
export type SourceFilter = 'ALL' | IngestSource;
export type StatusFilter = 'ALL' | IngestJobStatus;

export interface FilterOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface DemoConnectorOption {
  readonly source: IngestSource;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
}

// Helpers
function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

// Filter Options
export const SOURCE_FILTER_OPTIONS: readonly FilterOption<SourceFilter>[] = [
  { value: 'ALL', label: 'All' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'SLACK', label: 'Slack' },
  { value: 'PROCORE', label: 'Procore' },
  { value: 'CSV', label: 'CSV' },
];

export const STATUS_FILTER_OPTIONS: readonly FilterOption<StatusFilter>[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
];

// Demo Connector Options
export const DEMO_CONNECTOR_OPTIONS: readonly DemoConnectorOption[] = [
  {
    source: 'WHATSAPP',
    title: 'WhatsApp Export',
    description: 'Simulated thread archive',
    icon: 'lucideMessageSquare',
  },
  {
    source: 'SLACK',
    title: 'Slack Channels',
    description: 'Simulated JSON export',
    icon: 'lucideMessageSquare',
  },
  {
    source: 'PROCORE',
    title: 'Procore RFIs',
    description: 'Structured parent/child payload',
    icon: 'lucideDatabase',
  },
  {
    source: 'CSV',
    title: 'CSV Manifest',
    description: 'Tabular metadata batch',
    icon: 'lucideFileSpreadsheet',
  },
];

// Synthetic Demo File Names
export const DEMO_FILE_NAMES: Record<IngestSource, readonly string[]> = {
  WHATSAPP: ['whatsapp_field_dispatch_dec.txt', 'whatsapp_change_order_chat.txt'],
  SLACK: ['slack_engineering_rfis.json', 'slack_vendor_escalation.json'],
  PROCORE: ['procore_submittal_pkg_09.json', 'procore_change_orders_q4.json'],
  CSV: ['custodian_manifest_batch.csv', 'metadata_supplement_v2.csv'],
};

// Seed Jobs
export const SEED_INGEST_JOBS: readonly IngestJob[] = [
  {
    id: 'JOB-2406',
    fileName: 'slack_legal_ops_q4_threads.json',
    sizeBytes: 1_843_200,
    source: 'SLACK',
    status: 'PROCESSING',
    currentStage: 'BODY_SHA256',
    dedupeOutcome: 'PENDING',
    fileHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    bodyHash: null,
    createdAt: minutesAgo(2),
    readyForDiscovery: false,
    steps: [
      { stage: 'UPLOAD', label: 'Upload', status: 'DONE', durationMs: 410, note: 'Buffered locally' },
      { stage: 'FILE_SHA256', label: 'File SHA-256', status: 'DONE', durationMs: 280, note: 'Baseline recorded' },
      { stage: 'FILE_DEDUPE', label: 'File Dedupe', status: 'DONE', durationMs: 120, note: 'No file-hash match' },
      { stage: 'CONTENT_EXTRACT', label: 'Content Extract', status: 'DONE', durationMs: 620, note: '312 messages parsed' },
      { stage: 'NORMALIZATION', label: 'Normalization', status: 'DONE', durationMs: 340, note: 'Whitespace & casing normalized' },
      { stage: 'BODY_SHA256', label: 'Body SHA-256', status: 'RUNNING', note: 'Computing body baseline' },
      { stage: 'BODY_DEDUPE', label: 'Body Dedupe', status: 'WAITING' },
      { stage: 'VALIDATION', label: 'Validation', status: 'WAITING' },
      { stage: 'COMPLETE', label: 'Complete', status: 'WAITING' },
    ],
  },
  {
    id: 'JOB-2405',
    fileName: 'whatsapp_site_supervisors_nov.txt',
    sizeBytes: 642_048,
    source: 'WHATSAPP',
    status: 'COMPLETED',
    currentStage: 'COMPLETE',
    dedupeOutcome: 'UNIQUE',
    fileHash: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    bodyHash: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    createdAt: minutesAgo(14),
    readyForDiscovery: true,
    steps: [
      { stage: 'UPLOAD', label: 'Upload', status: 'DONE', durationMs: 290, note: 'Export ingested' },
      { stage: 'FILE_SHA256', label: 'File SHA-256', status: 'DONE', durationMs: 210, note: 'Baseline recorded' },
      { stage: 'FILE_DEDUPE', label: 'File Dedupe', status: 'DONE', durationMs: 95, note: 'Unique raw archive' },
      { stage: 'CONTENT_EXTRACT', label: 'Content Extract', status: 'DONE', durationMs: 480, note: '148 messages extracted' },
      { stage: 'NORMALIZATION', label: 'Normalization', status: 'DONE', durationMs: 260, note: 'Timestamps normalized' },
      { stage: 'BODY_SHA256', label: 'Body SHA-256', status: 'DONE', durationMs: 185, note: 'Body hash computed' },
      { stage: 'BODY_DEDUPE', label: 'Body Dedupe', status: 'DONE', durationMs: 110, note: 'No body match found' },
      { stage: 'VALIDATION', label: 'Validation', status: 'DONE', durationMs: 190, note: 'Schema checks passed' },
      { stage: 'COMPLETE', label: 'Complete', status: 'DONE', durationMs: 80, note: 'Ready for ECA Discovery' },
    ],
  },
  {
    id: 'JOB-2404',
    fileName: 'procore_rfi_batch_harbor_tower.json',
    sizeBytes: 2_940_928,
    source: 'PROCORE',
    status: 'COMPLETED',
    currentStage: 'COMPLETE',
    dedupeOutcome: 'UNIQUE',
    fileHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
    bodyHash: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
    createdAt: minutesAgo(38),
    readyForDiscovery: true,
    steps: [
      { stage: 'UPLOAD', label: 'Upload', status: 'DONE', durationMs: 520, note: 'Structured JSON uploaded' },
      { stage: 'FILE_SHA256', label: 'File SHA-256', status: 'DONE', durationMs: 310, note: 'Baseline recorded' },
      { stage: 'FILE_DEDUPE', label: 'File Dedupe', status: 'DONE', durationMs: 105, note: 'Unique source payload' },
      { stage: 'CONTENT_EXTRACT', label: 'Content Extract', status: 'DONE', durationMs: 740, note: '24 RFI triplets mapped' },
      { stage: 'NORMALIZATION', label: 'Normalization', status: 'DONE', durationMs: 360, note: 'Parent/child links preserved' },
      { stage: 'BODY_SHA256', label: 'Body SHA-256', status: 'DONE', durationMs: 220, note: 'Body hash computed' },
      { stage: 'BODY_DEDUPE', label: 'Body Dedupe', status: 'DONE', durationMs: 130, note: 'No body match found' },
      { stage: 'VALIDATION', label: 'Validation', status: 'DONE', durationMs: 245, note: 'Metadata verified' },
      { stage: 'COMPLETE', label: 'Complete', status: 'DONE', durationMs: 90, note: 'Ready for ECA Discovery' },
    ],
  },
  {
    id: 'JOB-2403',
    fileName: 'whatsapp_site_supervisors_nov_copy.txt',
    sizeBytes: 642_048,
    source: 'WHATSAPP',
    status: 'COMPLETED',
    currentStage: 'COMPLETE',
    dedupeOutcome: 'FILE_DUPE',
    duplicateOfJobId: 'JOB-2405',
    fileHash: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    bodyHash: null,
    createdAt: minutesAgo(62),
    readyForDiscovery: false,
    steps: [
      { stage: 'UPLOAD', label: 'Upload', status: 'DONE', durationMs: 270, note: 'File staged' },
      { stage: 'FILE_SHA256', label: 'File SHA-256', status: 'DONE', durationMs: 195, note: 'Baseline recorded' },
      { stage: 'FILE_DEDUPE', label: 'File Dedupe', status: 'DONE', durationMs: 90, note: 'Exact match with JOB-2405' },
      { stage: 'CONTENT_EXTRACT', label: 'Content Extract', status: 'SKIPPED', note: 'Skipped (file dupe)' },
      { stage: 'NORMALIZATION', label: 'Normalization', status: 'SKIPPED', note: 'Skipped (file dupe)' },
      { stage: 'BODY_SHA256', label: 'Body SHA-256', status: 'SKIPPED', note: 'Skipped (file dupe)' },
      { stage: 'BODY_DEDUPE', label: 'Body Dedupe', status: 'SKIPPED', note: 'Skipped (file dupe)' },
      { stage: 'VALIDATION', label: 'Validation', status: 'SKIPPED', note: 'Skipped (file dupe)' },
      { stage: 'COMPLETE', label: 'Complete', status: 'DONE', durationMs: 60, note: 'Suppressed as file duplicate' },
    ],
  },
  {
    id: 'JOB-2402',
    fileName: 'procore_rfi_reformatted.json',
    sizeBytes: 2_941_120,
    source: 'PROCORE',
    status: 'COMPLETED',
    currentStage: 'COMPLETE',
    dedupeOutcome: 'BODY_DUPE',
    duplicateOfJobId: 'JOB-2404',
    fileHash: 'e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683',
    bodyHash: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
    createdAt: minutesAgo(95),
    readyForDiscovery: false,
    steps: [
      { stage: 'UPLOAD', label: 'Upload', status: 'DONE', durationMs: 490, note: 'File staged' },
      { stage: 'FILE_SHA256', label: 'File SHA-256', status: 'DONE', durationMs: 300, note: 'Baseline recorded' },
      { stage: 'FILE_DEDUPE', label: 'File Dedupe', status: 'DONE', durationMs: 110, note: 'Raw file differs' },
      { stage: 'CONTENT_EXTRACT', label: 'Content Extract', status: 'DONE', durationMs: 710, note: '24 RFI triplets parsed' },
      { stage: 'NORMALIZATION', label: 'Normalization', status: 'DONE', durationMs: 345, note: 'Whitespace collapsed' },
      { stage: 'BODY_SHA256', label: 'Body SHA-256', status: 'DONE', durationMs: 210, note: 'Body hash computed' },
      { stage: 'BODY_DEDUPE', label: 'Body Dedupe', status: 'DONE', durationMs: 115, note: 'Content match with JOB-2404' },
      { stage: 'VALIDATION', label: 'Validation', status: 'SKIPPED', note: 'Skipped (body dupe)' },
      { stage: 'COMPLETE', label: 'Complete', status: 'DONE', durationMs: 70, note: 'Suppressed as body duplicate' },
    ],
  },
  {
    id: 'JOB-2401',
    fileName: 'vendor_invoice_log_2025.csv.gz',
    sizeBytes: 518_144,
    source: 'CSV',
    status: 'FAILED',
    currentStage: 'CONTENT_EXTRACT',
    dedupeOutcome: 'PENDING',
    fileHash: '7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451',
    bodyHash: null,
    errorMessage: 'Corrupt GZIP header detected at offset 0x04.',
    createdAt: minutesAgo(140),
    readyForDiscovery: false,
    steps: [
      { stage: 'UPLOAD', label: 'Upload', status: 'DONE', durationMs: 310, note: 'Archive received' },
      { stage: 'FILE_SHA256', label: 'File SHA-256', status: 'DONE', durationMs: 230, note: 'Baseline recorded' },
      { stage: 'FILE_DEDUPE', label: 'File Dedupe', status: 'DONE', durationMs: 100, note: 'No file-hash match' },
      { stage: 'CONTENT_EXTRACT', label: 'Content Extract', status: 'FAILED', durationMs: 160, note: 'Corrupt GZIP header' },
      { stage: 'NORMALIZATION', label: 'Normalization', status: 'WAITING' },
      { stage: 'BODY_SHA256', label: 'Body SHA-256', status: 'WAITING' },
      { stage: 'BODY_DEDUPE', label: 'Body Dedupe', status: 'WAITING' },
      { stage: 'VALIDATION', label: 'Validation', status: 'WAITING' },
      { stage: 'COMPLETE', label: 'Complete', status: 'WAITING' },
    ],
  },
];
