/*
   Ingest Models

   Typed domain contracts for ChainETL ingestion jobs, pipeline stages,
   deduplication outcomes, and queue filter state.
*/

// Types
export type IngestSource = 'WHATSAPP' | 'SLACK' | 'PROCORE' | 'CSV';
export type IngestJobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type DedupeOutcome = 'PENDING' | 'UNIQUE' | 'FILE_DUPE' | 'BODY_DUPE';

export type IngestStage =
  | 'UPLOAD'
  | 'FILE_SHA256'
  | 'FILE_DEDUPE'
  | 'CONTENT_EXTRACT'
  | 'NORMALIZATION'
  | 'BODY_SHA256'
  | 'BODY_DEDUPE'
  | 'VALIDATION'
  | 'COMPLETE';

export type StageStepStatus = 'WAITING' | 'RUNNING' | 'DONE' | 'SKIPPED' | 'FAILED';

export interface StageStep {
  readonly stage: IngestStage;
  readonly label: string;
  readonly status: StageStepStatus;
  readonly durationMs?: number;
  readonly note?: string;
}

export interface IngestJob {
  readonly id: string;
  readonly fileName: string;
  readonly sizeBytes: number;
  readonly source: IngestSource;
  readonly status: IngestJobStatus;
  readonly currentStage: IngestStage;
  readonly dedupeOutcome: DedupeOutcome;
  readonly fileHash: string | null;
  readonly bodyHash: string | null;
  readonly duplicateOfJobId?: string;
  readonly errorMessage?: string;
  readonly steps: readonly StageStep[];
  readonly createdAt: string;
  readonly readyForDiscovery: boolean;
}

export interface StageDefinition {
  readonly stage: IngestStage;
  readonly label: string;
}

export interface DemoJobOptions {
  readonly simulateFailure?: boolean;
}
