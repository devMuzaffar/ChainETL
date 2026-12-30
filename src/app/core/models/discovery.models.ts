/*
   Discovery Models

   Typed domain contracts for normalized discovery records, threaded messages,
   attachments, structured fields, risk flags, and triage filter selections.
*/

import { IngestSource } from '@app/core/models/ingest.models';

// Types
export type DiscoveryFlagType = 'PII' | 'PRIVILEGE' | 'FINANCIAL';
export type TriageStatus = 'UNREVIEWED' | 'INCLUDED' | 'EXCLUDED';
export type DiscoveryTabFilter = 'ALL' | 'FLAGGED' | 'INCLUDED' | 'EXCLUDED';
export type DiscoverySourceFilter = 'ALL' | IngestSource;

export interface DetectedFlag {
  readonly type: DiscoveryFlagType;
  readonly matchedText: string;
  readonly confidence: number;
}

export interface DiscoveryAttachment {
  readonly id: string;
  readonly name: string;
  readonly sizeLabel: string;
  readonly mimeType: string;
}

export interface DiscoveryMessageAttachment {
  readonly name: string;
  readonly sizeLabel: string;
}

export interface DiscoveryChatMessage {
  readonly id: string;
  readonly sender: string;
  readonly initials: string;
  readonly timestamp: string;
  readonly text: string;
  readonly isFlagged?: boolean;
  readonly attachments?: readonly DiscoveryMessageAttachment[];
}

export interface DiscoveryStructuredField {
  readonly label: string;
  readonly value: string;
}

export interface HighlightedSegment {
  readonly text: string;
  readonly flagType: DiscoveryFlagType | null;
}

export interface DiscoveryRecord {
  readonly id: string;
  readonly jobId: string;
  readonly fileName: string;
  readonly source: IngestSource;
  readonly custodian: string;
  readonly occurredAt: string;
  readonly normalizedText: string;
  readonly bodyHash: string;
  readonly metadata: Readonly<Record<string, string>>;
  readonly flags: readonly DetectedFlag[];
  readonly triageStatus: TriageStatus;
  readonly triageNote: string;
  readonly threadId: string;
  readonly threadTitle: string;
  readonly participants: readonly string[];
  readonly messageCount: number;
  readonly dateRange: string;
  readonly attachments: readonly DiscoveryAttachment[];
  readonly messages?: readonly DiscoveryChatMessage[];
  readonly structuredFields?: readonly DiscoveryStructuredField[];
}

export interface DiscoveryDatasetOption {
  readonly jobId: string;
  readonly fileName: string;
  readonly source: IngestSource;
  readonly recordCount: number;
}

export interface DiscoveryFilterOption<T extends string> {
  readonly value: T;
  readonly label: string;
}
