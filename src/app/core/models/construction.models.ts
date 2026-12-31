/*
   Construction Models

   TypeScript interfaces and union types for structured Procore and Primavera P6
   construction records preserved as Parent, Child, and Preserved File-Triplets.
*/

// Types
export type ConstructionSource = 'Procore' | 'Primavera';
export type ConstructionRecordType = 'RFI' | 'Change Order' | 'Submittal' | 'Schedule';
export type WorkflowStatus = 'Open' | 'Approved' | 'Rejected';
export type IntegrityStatus = 'UNCHECKED' | 'VERIFIED' | 'MISMATCH';
export type ApprovalStage = 'Requested' | 'Reviewed' | 'Approved' | 'Rejected';

export type ConstructionSourceFilter = 'ALL' | ConstructionSource;
export type ConstructionTypeFilter = 'ALL' | ConstructionRecordType;

export interface ConstructionFilterOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface DrawingRevision {
  readonly sheetNumber: string;
  readonly revision: string;
  readonly fileName: string;
  readonly uploadedAt: string;
}

export interface ConstructionComment {
  readonly author: string;
  readonly timestamp: string;
  readonly body: string;
}

export interface ApprovalTrailEntry {
  readonly stage: ApprovalStage;
  readonly actor: string;
  readonly role: string;
  readonly timestamp: string;
  readonly note?: string;
}

export interface ConstructionRecordParent {
  readonly projectName: string;
  readonly specSection: string;
  readonly author: string;
  readonly sourceRef: string;
  readonly drawingRevisions: readonly DrawingRevision[];
}

export interface ConstructionRecordChild {
  readonly summaryText: string;
  readonly officialResponse: string;
  readonly comments: readonly ConstructionComment[];
  readonly approvalTrail: readonly ApprovalTrailEntry[];
}

export interface ConstructionRecordPreserved {
  readonly custodyPath: string;
  readonly storedSha256: string;
  readonly lastComputedSha256?: string;
  readonly integrityStatus: IntegrityStatus;
  readonly isTamperSimulated?: boolean;
  readonly rawPayload: Record<string, unknown>;
}

export interface ConstructionRecord {
  readonly id: string;
  readonly sourceJobId: string;
  readonly source: ConstructionSource;
  readonly recordType: ConstructionRecordType;
  readonly title: string;
  readonly status: WorkflowStatus;
  readonly custodian: string;
  readonly createdAt: string;
  readonly selectedForExport: boolean;
  readonly costImpact?: string;
  readonly scheduleImpact?: string;
  readonly parent: ConstructionRecordParent;
  readonly child: ConstructionRecordChild;
  readonly preserved: ConstructionRecordPreserved;
}
