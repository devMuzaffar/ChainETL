/*
   Construction Utilities

   Pure helpers for SHA-256 payload hashing, JSON formatting, readable date
   display, and semantic badge or indicator styling on the Construction view.
*/

import {
  ApprovalStage,
  ConstructionSource,
  IntegrityStatus,
  WorkflowStatus,
} from '@app/core/models/construction.models';
import { computeSha256Hex } from '@app/core/utils/ingest.utils';

// Hashing & Serialization
export async function computePayloadSha256(payload: Record<string, unknown>): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return computeSha256Hex(bytes.buffer as ArrayBuffer);
}

export function formatRawPayloadJson(payload: Record<string, unknown>): string {
  return JSON.stringify(payload, null, 2);
}

// Formatting
export function formatConstructionDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatConstructionDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

// Styling Helpers
export function sourceBadgeClass(source: ConstructionSource): string {
  return source === 'Procore'
    ? 'border-status-orange/25 bg-status-orange-soft text-status-orange'
    : 'border-status-blue/25 bg-status-blue-soft text-status-blue';
}

export function workflowBadgeClass(status: WorkflowStatus): string {
  switch (status) {
    case 'Approved':
      return 'border-brand-accent/30 bg-brand-accent/12 text-brand-accent';
    case 'Open':
      return 'border-status-amber/25 bg-status-amber-soft text-status-amber';
    case 'Rejected':
      return '';
  }
}

export function workflowDotClass(status: WorkflowStatus): string {
  switch (status) {
    case 'Approved':
      return 'bg-brand-accent';
    case 'Open':
      return 'bg-status-amber';
    case 'Rejected':
      return 'bg-destructive';
  }
}

export function integrityBadgeClass(status: IntegrityStatus): string {
  switch (status) {
    case 'VERIFIED':
      return 'border-brand-accent/30 bg-brand-accent/12 text-brand-accent';
    case 'MISMATCH':
      return '';
    case 'UNCHECKED':
      return 'border-border bg-muted text-muted-foreground';
  }
}

export function approvalDotClass(stage: ApprovalStage): string {
  switch (stage) {
    case 'Approved':
      return 'bg-brand-accent';
    case 'Rejected':
      return 'bg-destructive';
    case 'Reviewed':
      return 'bg-status-blue';
    case 'Requested':
      return 'bg-status-amber';
  }
}
