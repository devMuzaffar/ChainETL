/*
   Discovery Utilities

   Pure helpers for formatting timestamps, safe inline risk-phrase highlighting,
   attachment size totals, synthesizing records from ingest jobs, and CSV export.
*/

import {
  DetectedFlag,
  DiscoveryAttachment,
  DiscoveryChatMessage,
  DiscoveryFlagType,
  DiscoveryRecord,
  DiscoveryStructuredField,
  HighlightedSegment,
} from '@app/core/models/discovery.models';
import { IngestJob, IngestSource } from '@app/core/models/ingest.models';
import { SOURCE_LABELS } from '@app/core/utils/ingest.utils';

// Constants
const HANDOFF_CUSTODIANS: Record<IngestSource, readonly string[]> = {
  WHATSAPP: ['Marcus Chen', 'Priya Nair', 'Elena Ortiz'],
  SLACK: ['Jordan Patel', 'Dana Brooks', 'Alex Kim'],
  PROCORE: ['Site Superintendent', 'Structural Engineer', 'Project Controls'],
  CSV: ['Records Operations', 'Compliance Analyst', 'Vendor Accounting'],
};

const HANDOFF_SNIPPETS: Record<IngestSource, readonly string[]> = {
  WHATSAPP: [
    'Confirmed delivery delay on phase two steel beams. Please forward updated invoice summary to counsel before Friday.',
    'Sharing site contact phone 415-555-0194 so inspector can confirm footing measurements tomorrow morning.',
    'Drafted response to subcontractor claim; hold distribution until legal counsel reviews privileged notes.',
  ],
  SLACK: [
    'Posted revised change-order budget ($148,500) in #harbor-commercial for final sign-off before month close.',
    'Attaching vendor W-9 reference SSN-ending 4418 redacted pending compliance verification.',
    'Outside counsel advised marking all RFI-042 pricing commentary under attorney-client review.',
  ],
  PROCORE: [
    'RFI submission normalized from parent PDF with preserved JSON schema reference for curtain wall flashing variance.',
    'Change Order proposal totals $92,400 covering accelerated crane standby and overtime crew charges.',
    'Submittal notes include consultant email review regarding potential warranty dispute — hold for privilege check.',
  ],
  CSV: [
    'Normalized ledger row referencing wire payment batch #4402 ($31,750.00) tied to vendor contract addendum B.',
    'Custodian export entry containing direct contact address and phone metadata normalized from source CSV row.',
    'Routine manifest record linked to archived shipping confirmation with no elevated risk indicators detected.',
  ],
};

// Formatting Helpers
export function formatOccurredAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function truncateHash(hash: string, prefixLen = 10, suffixLen = 8): string {
  if (!hash) return '—';
  if (hash.length <= prefixLen + suffixLen + 1) return hash;
  return `${hash.slice(0, prefixLen)}…${hash.slice(-suffixLen)}`;
}

export function flagLabel(type: DiscoveryFlagType): string {
  switch (type) {
    case 'PII':
      return 'PII';
    case 'PRIVILEGE':
      return 'Privilege';
    case 'FINANCIAL':
      return 'Financial';
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function formatTotalAttachmentSize(attachments: readonly DiscoveryAttachment[]): string {
  if (attachments.length === 0) return '0 KB';

  let totalKb = 0;
  for (const attachment of attachments) {
    const match = attachment.sizeLabel.match(/^([\d.]+)\s*(B|KB|MB|GB)$/i);
    if (!match) continue;
    const value = Number.parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    if (unit === 'B') totalKb += value / 1024;
    else if (unit === 'KB') totalKb += value;
    else if (unit === 'MB') totalKb += value * 1024;
    else if (unit === 'GB') totalKb += value * 1024 * 1024;
  }

  if (totalKb >= 1024) {
    return `${(totalKb / 1024).toFixed(1)} MB`;
  }
  return `${Math.round(totalKb)} KB`;
}

// Safe Inline Highlighting (No innerHTML)
export function splitTextWithFlags(
  text: string,
  flags: readonly DetectedFlag[],
): HighlightedSegment[] {
  if (!text || flags.length === 0) {
    return [{ text, flagType: null }];
  }

  const phrases = flags
    .map((flag) => ({ phrase: flag.matchedText.trim(), type: flag.type }))
    .filter((entry) => entry.phrase.length > 0)
    .sort((a, b) => b.phrase.length - a.phrase.length);

  if (phrases.length === 0) {
    return [{ text, flagType: null }];
  }

  const lowerText = text.toLowerCase();
  const segments: HighlightedSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    let bestStart = -1;
    let bestMatch: { phrase: string; type: DiscoveryFlagType } | null = null;

    for (const entry of phrases) {
      const idx = lowerText.indexOf(entry.phrase.toLowerCase(), cursor);
      if (idx === -1) continue;
      if (bestStart === -1 || idx < bestStart) {
        bestStart = idx;
        bestMatch = entry;
      }
    }

    if (bestStart === -1 || !bestMatch) {
      segments.push({ text: text.slice(cursor), flagType: null });
      break;
    }

    if (bestStart > cursor) {
      segments.push({ text: text.slice(cursor, bestStart), flagType: null });
    }

    segments.push({
      text: text.slice(bestStart, bestStart + bestMatch.phrase.length),
      flagType: bestMatch.type,
    });
    cursor = bestStart + bestMatch.phrase.length;
  }

  return segments;
}

// Sample Flag Detection
export function detectSampleFlags(text: string): DetectedFlag[] {
  const flags: DetectedFlag[] = [];
  const lower = text.toLowerCase();

  if (/\b\d{3}-\d{3}-\d{4}\b|\bssn\b|\bphone\b|\baddress\b/.test(lower)) {
    const phoneMatch = text.match(/\b\d{3}-\d{3}-\d{4}\b/);
    flags.push({
      type: 'PII',
      matchedText: phoneMatch ? phoneMatch[0] : 'contact identifier',
      confidence: 0.91,
    });
  }

  if (/\bprivilege\b|\bcounsel\b|\battorney-client\b/.test(lower)) {
    const match = text.match(/attorney-client review|legal counsel|outside counsel|counsel/i);
    flags.push({
      type: 'PRIVILEGE',
      matchedText: match ? match[0] : 'counsel',
      confidence: 0.88,
    });
  }

  if (/\$[\d,]+|\binvoice\b|\bwire payment\b|\bbudget\b/.test(lower)) {
    const amountMatch = text.match(/\$[\d,]+(?:\.\d{2})?/);
    flags.push({
      type: 'FINANCIAL',
      matchedText: amountMatch ? amountMatch[0] : 'invoice',
      confidence: 0.84,
    });
  }

  return flags;
}

// Handoff Record Generator
export function generateRecordsForJob(job: IngestJob, startNumber: number): DiscoveryRecord[] {
  const custodians = HANDOFF_CUSTODIANS[job.source];
  const snippets = HANDOFF_SNIPPETS[job.source];
  const baseTime = new Date(job.createdAt).getTime();
  const safeBodyHash = job.bodyHash ?? job.fileHash ?? '';
  const isChat = job.source === 'WHATSAPP' || job.source === 'SLACK';

  return snippets.map((snippet, index) => {
    const id = `REC-${String(startNumber + index).padStart(4, '0')}`;
    const occurredAt = new Date(baseTime + index * 4 * 60_000).toISOString();
    const custodian = custodians[index % custodians.length];
    const flags = detectSampleFlags(snippet);
    const threadId = `THR-${String(startNumber + index).padStart(5, '0')}`;
    const threadTitle = isChat
      ? `${SOURCE_LABELS[job.source]} — ${job.fileName.replace(/\.[^.]+$/, '')}`
      : job.fileName;

    const attachments: DiscoveryAttachment[] =
      index === 0
        ? [{ id: `ATT-${startNumber + index}-1`, name: `${job.id.toLowerCase()}_extract.pdf`, sizeLabel: '640 KB', mimeType: 'application/pdf' }]
        : [];

    const messages: DiscoveryChatMessage[] | undefined = isChat
      ? [
          {
            id: `${id}-m1`,
            sender: custodians[(index + 1) % custodians.length],
            initials: getInitials(custodians[(index + 1) % custodians.length]),
            timestamp: '09:12 AM',
            text: `Checking in on the latest update from ${job.fileName}.`,
          },
          {
            id: `${id}-m2`,
            sender: custodian,
            initials: getInitials(custodian),
            timestamp: '09:18 AM',
            text: snippet,
            isFlagged: flags.length > 0,
            attachments: attachments.length > 0 ? [{ name: attachments[0].name, sizeLabel: attachments[0].sizeLabel }] : undefined,
          },
          {
            id: `${id}-m3`,
            sender: custodians[(index + 2) % custodians.length],
            initials: getInitials(custodians[(index + 2) % custodians.length]),
            timestamp: '09:24 AM',
            text: 'Received — tracking this in the discovery triage queue.',
          },
        ]
      : undefined;

    const structuredFields: DiscoveryStructuredField[] | undefined = !isChat
      ? [
          { label: 'Record Reference', value: job.source === 'PROCORE' ? `RFI-${104 + index}` : `ROW-${index + 1}` },
          { label: 'Source File', value: job.fileName },
          { label: 'Custodian', value: custodian },
          { label: 'Ingest Job', value: job.id },
        ]
      : undefined;

    return {
      id,
      jobId: job.id,
      fileName: job.fileName,
      source: job.source,
      custodian,
      occurredAt,
      normalizedText: snippet,
      bodyHash: safeBodyHash,
      metadata: {
        Dataset: job.fileName,
        Source: SOURCE_LABELS[job.source],
        Segment: `${index + 1} of ${snippets.length}`,
      },
      flags,
      triageStatus: 'UNREVIEWED',
      triageNote: '',
      threadId,
      threadTitle,
      participants: [...custodians],
      messageCount: isChat ? 3 : 1,
      dateRange: formatOccurredAt(occurredAt),
      attachments,
      messages,
      structuredFields,
    };
  });
}

// CSV Export
function escapeCsvCell(value: string): string {
  const escaped = value.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function exportDiscoveryRecordsToCsv(records: readonly DiscoveryRecord[]): string {
  const headers = [
    'Record ID',
    'Thread ID',
    'Job ID',
    'File Name',
    'Source',
    'Custodian',
    'Occurred At',
    'Triage Status',
    'Detected Flags',
    'Body SHA-256',
    'Normalized Text',
    'Triage Note',
  ];

  const rows = records.map((record) =>
    [
      record.id,
      record.threadId,
      record.jobId,
      record.fileName,
      record.source,
      record.custodian,
      record.occurredAt,
      record.triageStatus,
      record.flags.map((flag) => `${flag.type}:${flag.matchedText}`).join('; '),
      record.bodyHash,
      record.normalizedText,
      record.triageNote,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
