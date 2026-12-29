/*
   ETL Models

   Shared domain interfaces and union types for ingestion jobs, discovery
   messages, Procore parent/child/preserved records, and export audit logs.
*/

// Types

export type SourceType = 'SLACK' | 'WHATSAPP' | 'PROCORE' | 'CSV';
export type JobStatus = 'QUEUED' | 'PROCESSING' | 'VALIDATED' | 'FAILED';
export type ExportFormat = 'DAT' | 'RSMF' | 'PDF';

export interface IngestionJob {
    id: string;
    fileName: string;
    sourceType: SourceType;
    rawSha256: string;
    transformedSha256: string | null;
    status: JobStatus;
    totalRecords: number;
    uniqueCount: number;
    duplicateCount: number;
    errorMessage?: string;
    createdAt: string;
}

export interface DiscoveryMessage {
    id: string;
    jobId: string;
    threadId: string;
    threadTitle: string;
    source: 'SLACK' | 'WHATSAPP';
    sender: string;
    participants: string[];
    timestamp: string;
    body: string;
    fileHash: string;
    bodyHash: string;
    attachments: string[];
    isDuplicate: boolean;
    culled: boolean;
    tags: ('Responsive' | 'Privileged' | 'Confidential' | 'Junk')[];
}

export interface ProCoreTriplet {
    id: string;
    recordType: 'RFI' | 'CHANGE_ORDER' | 'SUBMITTAL';
    recordNumber: string;
    projectName: string;
    title: string;
    parentFile: {
        fileName: string;
        mimeType: string;
        sizeKb: number;
        collectedAt: string;
        sha256: string;
    };
    childText: {
        parentId: string;
        extractedBody: string;
        wordCount: number;
    };
    preservedData: {
        chainOfCustodyPath: string;
        rawJson: Record<string, unknown>;
        verifiedSha256: string;
    };
}

export interface DatColumnMapping {
    sourceField: string;
    targetColumn: string;
    required: boolean;
}

export interface ExportAuditLog {
    id: string;
    subsetName: string;
    format: ExportFormat;
    itemCount: number;
    estimatedSizeKb: number;
    activeFiltersSummary: string;
    outputSha256: string;
    exportedAt: string;
}
