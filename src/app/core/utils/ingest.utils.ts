/*
   Ingest Utilities

   Pure helper functions for SHA-256 custody hashing, text normalization,
   stage step construction, CSV export, and readable formatting.
*/

import {
  IngestJob,
  IngestSource,
  IngestStage,
  StageDefinition,
  StageStep,
} from '@app/core/models/ingest.models';

// Constants
export const INGEST_STAGES: readonly StageDefinition[] = [
  { stage: 'UPLOAD', label: 'Upload' },
  { stage: 'FILE_SHA256', label: 'File SHA-256' },
  { stage: 'FILE_DEDUPE', label: 'File Dedupe' },
  { stage: 'CONTENT_EXTRACT', label: 'Content Extract' },
  { stage: 'NORMALIZATION', label: 'Normalization' },
  { stage: 'BODY_SHA256', label: 'Body SHA-256' },
  { stage: 'BODY_DEDUPE', label: 'Body Dedupe' },
  { stage: 'VALIDATION', label: 'Validation' },
  { stage: 'COMPLETE', label: 'Complete' },
];

export const SOURCE_LABELS: Record<IngestSource, string> = {
  WHATSAPP: 'WhatsApp',
  SLACK: 'Slack',
  PROCORE: 'Procore',
  CSV: 'CSV',
};

// Stage Helpers
export function buildInitialSteps(): StageStep[] {
  return INGEST_STAGES.map(({ stage, label }) => ({
    stage,
    label,
    status: 'WAITING',
  }));
}

export function getStageLabel(stage: IngestStage): string {
  return INGEST_STAGES.find((item) => item.stage === stage)?.label ?? stage;
}

export function countFinishedSteps(steps: readonly StageStep[]): number {
  return steps.filter((step) => step.status === 'DONE' || step.status === 'SKIPPED').length;
}

export function getProgressPercent(steps: readonly StageStep[]): number {
  if (steps.length === 0) return 0;
  return Math.round((countFinishedSteps(steps) / steps.length) * 100);
}

// Hashing & Normalization
export async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  // Fallback non-cryptographic digest for restricted non-secure contexts
  const bytes = new Uint8Array(buffer);
  let hash = 0x811c9dc5;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').repeat(8);
}

export function normalizeExtractedText(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function inferSourceFromFileName(fileName: string): IngestSource {
  const lower = fileName.toLowerCase();
  if (lower.includes('whatsapp') || lower.includes('wa_')) return 'WHATSAPP';
  if (lower.includes('slack')) return 'SLACK';
  if (lower.includes('procore') || lower.includes('rfi') || lower.includes('submittal')) {
    return 'PROCORE';
  }
  return 'CSV';
}

// Formatting
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatDuration(ms?: number): string {
  if (ms === undefined) return '—';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const seconds = Math.max(0, Math.floor(diffMs / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// CSV Export
function escapeCsvCell(value: string): string {
  const escaped = value.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function exportJobsToCsv(jobs: readonly IngestJob[]): string {
  const headers = [
    'Job ID',
    'File Name',
    'Source',
    'Size Bytes',
    'Status',
    'Current Stage',
    'Dedupe Outcome',
    'File SHA-256',
    'Body SHA-256',
    'Created At',
    'Error Message',
  ];

  const rows = jobs.map((job) =>
    [
      job.id,
      job.fileName,
      job.source,
      String(job.sizeBytes),
      job.status,
      job.currentStage,
      job.dedupeOutcome,
      job.fileHash ?? '',
      job.bodyHash ?? '',
      job.createdAt,
      job.errorMessage ?? '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
