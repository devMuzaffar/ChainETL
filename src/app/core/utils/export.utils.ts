/*
   Export Utilities

   Pure helpers for estimating extraction package size, filtering Discovery
   records by attachment rule, generating real .dat and RSMF JSON load files,
   rendering live previews, and triggering browser Blob downloads.
*/

import { ConstructionRecord } from '@app/core/models/construction.models';
import { DiscoveryRecord } from '@app/core/models/discovery.models';
import {
  AttachmentRule,
  ConversationGrouping,
  DatColumnKey,
  ExportFormat,
} from '@app/core/models/export.models';

// Constants
const DAT_QUALIFIER = 'þ';
const DAT_DELIMITER = '|';

interface ExportRow {
  readonly BEGDOC: string;
  readonly CUSTODIAN: string;
  readonly SOURCE: string;
  readonly SHA256: string;
  readonly CREATED_AT: string;
  readonly STATUS: string;
}

// Formatting Labels
export function exportFormatLabel(format: ExportFormat): string {
  switch (format) {
    case 'RSMF':
      return 'RSMF';
    case 'DAT':
      return '.dat';
    case 'SUMMARY':
      return 'Summary';
  }
}

export function groupingLabel(grouping: ConversationGrouping): string {
  switch (grouping) {
    case 'day':
      return 'Day Conversation';
    case 'weekly':
      return 'Weekly Conversation';
    case 'full':
      return 'Full Conversation';
    case 'single':
      return 'Single Messages';
  }
}

export function attachmentRuleLabel(rule: AttachmentRule): string {
  switch (rule) {
    case 'ANY':
      return 'Any Attachments';
    case 'WITH_ATTACHMENTS':
      return 'With Attachments Only';
    case 'WITHOUT_ATTACHMENTS':
      return 'Without Attachments';
  }
}

// Filtering & Size Estimation
export function filterDiscoveryByAttachmentRule(
  records: readonly DiscoveryRecord[],
  rule: AttachmentRule,
): DiscoveryRecord[] {
  if (rule === 'WITH_ATTACHMENTS') {
    return records.filter((record) => record.attachments.length > 0);
  }
  if (rule === 'WITHOUT_ATTACHMENTS') {
    return records.filter((record) => record.attachments.length === 0);
  }
  return [...records];
}

export function estimatePackageSizeKb(
  discoveryCount: number,
  constructionCount: number,
  formats: readonly ExportFormat[],
  grouping: ConversationGrouping,
): number {
  const totalItems = discoveryCount + constructionCount;
  if (totalItems === 0 || formats.length === 0) return 0;

  const groupingFactor =
    grouping === 'single' ? 1.35 : grouping === 'day' ? 1.1 : grouping === 'weekly' ? 1.0 : 0.9;
  let totalKb = 0;

  for (const format of formats) {
    if (format === 'RSMF') {
      totalKb += discoveryCount * 14 * groupingFactor + constructionCount * 22;
    } else if (format === 'DAT') {
      totalKb += totalItems * 1.4;
    } else if (format === 'SUMMARY') {
      totalKb += 24 + totalItems * 2.5;
    }
  }

  return Math.max(1, Math.round(totalKb));
}

// Load File Builders
function buildExportRows(
  discoveryRecords: readonly DiscoveryRecord[],
  constructionRecords: readonly ConstructionRecord[],
): ExportRow[] {
  const discoveryRows: ExportRow[] = discoveryRecords.map((record) => ({
    BEGDOC: record.id,
    CUSTODIAN: record.custodian,
    SOURCE: record.source,
    SHA256: record.bodyHash ?? 'UNAVAILABLE',
    CREATED_AT: record.occurredAt,
    STATUS: record.triageStatus,
  }));

  const constructionRows: ExportRow[] = constructionRecords.map((record) => ({
    BEGDOC: record.id,
    CUSTODIAN: record.custodian,
    SOURCE: `${record.source} (${record.recordType})`,
    SHA256: record.preserved.storedSha256 || 'PENDING',
    CREATED_AT: record.createdAt,
    STATUS: record.status,
  }));

  return [...discoveryRows, ...constructionRows];
}

function wrapDatCell(value: string): string {
  const cleaned = value.replaceAll(DAT_QUALIFIER, '').replaceAll('\r', ' ').replaceAll('\n', ' ');
  return `${DAT_QUALIFIER}${cleaned}${DAT_QUALIFIER}`;
}

export function buildDatContent(
  discoveryRecords: readonly DiscoveryRecord[],
  constructionRecords: readonly ConstructionRecord[],
  columns: readonly DatColumnKey[],
): string {
  const activeColumns: readonly DatColumnKey[] =
    columns.length > 0 ? columns : ['BEGDOC', 'CUSTODIAN', 'SOURCE', 'SHA256', 'CREATED_AT', 'STATUS'];
  const header = activeColumns.map(wrapDatCell).join(DAT_DELIMITER);
  const rows = buildExportRows(discoveryRecords, constructionRecords).map((row) =>
    activeColumns.map((column) => wrapDatCell(row[column])).join(DAT_DELIMITER),
  );
  return [header, ...rows].join('\n');
}

export function buildRsmfPayload(params: {
  subsetName: string;
  matterRef: string;
  grouping: ConversationGrouping;
  attachmentRule: AttachmentRule;
  excludeZeroByte: boolean;
  discoveryRecords: readonly DiscoveryRecord[];
  constructionRecords: readonly ConstructionRecord[];
}): string {
  const payload = {
    schema: 'chainetl.rsmf.package.v1',
    subsetName: params.subsetName,
    matterRef: params.matterRef,
    generatedAt: new Date().toISOString(),
    packagingRules: {
      conversationGrouping: params.grouping,
      attachmentRule: params.attachmentRule,
      excludeZeroByteAttachments: params.excludeZeroByte,
    },
    counts: {
      discovery: params.discoveryRecords.length,
      construction: params.constructionRecords.length,
      total: params.discoveryRecords.length + params.constructionRecords.length,
    },
    discoveryEvents: params.discoveryRecords.map((record) => ({
      id: record.id,
      threadId: record.threadId,
      source: record.source,
      custodian: record.custodian,
      occurredAt: record.occurredAt,
      bodySha256: record.bodyHash,
      triageStatus: record.triageStatus,
      messageCount: record.messageCount,
      participants: record.participants,
      attachments: record.attachments.map((att) => att.name),
      preview: record.normalizedText,
    })),
    constructionTriplets: params.constructionRecords.map((record) => ({
      id: record.id,
      sourceJobId: record.sourceJobId,
      source: record.source,
      recordType: record.recordType,
      title: record.title,
      status: record.status,
      custodian: record.custodian,
      createdAt: record.createdAt,
      custodyPath: record.preserved.custodyPath,
      storedSha256: record.preserved.storedSha256,
      rawPayload: record.preserved.rawPayload,
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function buildOutputPreview(params: {
  formats: readonly ExportFormat[];
  datColumns: readonly DatColumnKey[];
  grouping: ConversationGrouping;
  attachmentRule: AttachmentRule;
  excludeZeroByte: boolean;
  discoveryRecords: readonly DiscoveryRecord[];
  constructionRecords: readonly ConstructionRecord[];
}): string {
  const sampleDiscovery = params.discoveryRecords.slice(0, 2);
  const sampleConstruction = params.constructionRecords.slice(0, 1);

  if (params.formats.includes('DAT')) {
    const dat = buildDatContent(sampleDiscovery, sampleConstruction, params.datColumns);
    return dat.split('\n').slice(0, 3).join('\n');
  }

  if (params.formats.includes('RSMF')) {
    const rsmf = buildRsmfPayload({
      subsetName: 'Preview Subset',
      matterRef: 'Acme Corp v. Horizon',
      grouping: params.grouping,
      attachmentRule: params.attachmentRule,
      excludeZeroByte: params.excludeZeroByte,
      discoveryRecords: sampleDiscovery.slice(0, 1),
      constructionRecords: [],
    });
    return rsmf.split('\n').slice(0, 12).join('\n') + '\n  ...';
  }

  return 'Printable HTML/PDF summary selected.\nUse Generate & Download to open the browser print dialog.';
}

// File Slug & Download
export function sanitizeFileSlug(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'chainetl-export';
}

export function triggerBlobDownload(content: string, fileName: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
