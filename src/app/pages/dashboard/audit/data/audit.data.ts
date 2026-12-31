/*
   Audit Data

   Event-type filter options and realistic baseline Audit Log entries spanning
   Session, Job, Filter, Tag, Verify, and Output workflows across recent dates.
*/

import { AuditEvent, AuditEventTypeFilter, AuditFilterOption } from '@app/core/models/audit.models';

// Helpers
function daysAgoAt(daysAgo: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

// Filter Options
export const AUDIT_EVENT_TYPE_OPTIONS: readonly AuditFilterOption<AuditEventTypeFilter>[] = [
  { value: 'ALL', label: 'All events' },
  { value: 'Session', label: 'Session' },
  { value: 'Job', label: 'Job' },
  { value: 'Filter', label: 'Filter' },
  { value: 'Tag', label: 'Tag' },
  { value: 'Verify', label: 'Verify' },
  { value: 'Output', label: 'Output' },
];

// Seed Events
export const SEED_AUDIT_EVENTS: readonly AuditEvent[] = [
  {
    id: 'AUD-1010',
    eventType: 'Output',
    title: 'Output File Downloaded',
    description: 'Downloaded Concordance .dat overlay and RSMF package for Harbor Tower phase review.',
    actor: 'elena.vance@chainetl.local',
    metadata: 'EXT-103',
    timestamp: daysAgoAt(0, 17, 32),
  },
  {
    id: 'AUD-1009',
    eventType: 'Verify',
    title: 'SHA-256 Verified',
    description: 'Re-verified preserved JSON payload digest against baseline custody hash with exact match.',
    actor: 'carlos.mendoza@chainetl.local',
    metadata: 'SCH-009',
    timestamp: daysAgoAt(0, 15, 18),
  },
  {
    id: 'AUD-1008',
    eventType: 'Tag',
    title: 'Triage Updated',
    description: 'Marked WhatsApp thread REC-1001 as Included for Schema Mapper and Export staging.',
    actor: 'elena.vance@chainetl.local',
    metadata: 'REC-1001',
    timestamp: daysAgoAt(0, 11, 45),
  },
  {
    id: 'AUD-1007',
    eventType: 'Filter',
    title: 'Corpus Filter Applied',
    description: 'Filtered Discovery corpus to Flagged records linked to Harbor Tower Procore batch.',
    actor: 'priya.nair@chainetl.local',
    metadata: 'JOB-2404',
    timestamp: daysAgoAt(0, 9, 20),
  },
  {
    id: 'AUD-1006',
    eventType: 'Session',
    title: 'User Signed In',
    description: 'Authenticated into the ChainETL demo workspace.',
    actor: 'elena.vance@chainetl.local',
    metadata: 'WEB-SESSION',
    timestamp: daysAgoAt(0, 8, 55),
  },
  {
    id: 'AUD-1005',
    eventType: 'Job',
    title: 'Job Completed',
    description: 'Finished 9-stage normalization and dual-hash deduplication for 24 Procore RFI triplets.',
    actor: 'system@chainetl.local',
    metadata: 'JOB-2404',
    timestamp: daysAgoAt(1, 16, 40),
  },
  {
    id: 'AUD-1004',
    eventType: 'Verify',
    title: 'Duplicate Suppressed',
    description: 'Matched normalized body SHA-256 digest against JOB-2404 and flagged reformatted upload.',
    actor: 'system@chainetl.local',
    metadata: 'JOB-2402',
    timestamp: daysAgoAt(1, 14, 12),
  },
  {
    id: 'AUD-1003',
    eventType: 'Job',
    title: 'Job Failed',
    description: 'Extraction halted due to corrupt GZIP header detected at offset 0x04.',
    actor: 'system@chainetl.local',
    metadata: 'JOB-2401',
    timestamp: daysAgoAt(1, 10, 5),
  },
  {
    id: 'AUD-1002',
    eventType: 'Output',
    title: 'Extraction Created',
    description: 'Generated Initial RFI Counsel Review subset containing 18 Discovery and 4 Construction items.',
    actor: 'priya.nair@chainetl.local',
    metadata: 'EXT-102',
    timestamp: daysAgoAt(2, 18, 15),
  },
  {
    id: 'AUD-1001',
    eventType: 'Tag',
    title: 'Export Flag Updated',
    description: 'Queued Change Order CO-108 File-Triplet for downstream extraction packaging.',
    actor: 'priya.nair@chainetl.local',
    metadata: 'CO-108',
    timestamp: daysAgoAt(2, 13, 27),
  },
];
