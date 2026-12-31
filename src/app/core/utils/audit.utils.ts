/*
   Audit Utilities

   Pure helper functions for date grouping, readable timestamp formatting,
   semantic event badges, icon mapping, and CSV export of filtered audit rows.
*/

import { AuditDateGroup, AuditEvent, AuditEventType } from '@app/core/models/audit.models';

// Date Formatting & Grouping
export function toLocalDateKey(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate.slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatAuditDateHeader(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatAuditTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function groupAuditEventsByDate(events: readonly AuditEvent[]): AuditDateGroup[] {
  const sorted = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
  const map = new Map<string, AuditEvent[]>();

  for (const event of sorted) {
    const key = toLocalDateKey(event.timestamp);
    const existing = map.get(key);
    if (existing) {
      existing.push(event);
    } else {
      map.set(key, [event]);
    }
  }

  return Array.from(map.entries()).map(([dateKey, groupedEvents]) => ({
    dateKey,
    dateLabel: formatAuditDateHeader(groupedEvents[0].timestamp),
    events: groupedEvents,
  }));
}

// Icon & Badge Helpers
export function auditEventIcon(type: AuditEventType): string {
  switch (type) {
    case 'Session':
      return 'lucideLogIn';
    case 'Job':
      return 'lucideBriefcase';
    case 'Filter':
      return 'lucideFilter';
    case 'Tag':
      return 'lucideTag';
    case 'Verify':
      return 'lucideShieldCheck';
    case 'Output':
      return 'lucideDownload';
  }
}

export function auditEventBadgeClass(type: AuditEventType): string {
  switch (type) {
    case 'Session':
      return 'border-border bg-secondary text-secondary-foreground';
    case 'Job':
      return 'border-status-blue/25 bg-status-blue-soft text-status-blue';
    case 'Filter':
      return 'border-border bg-muted text-muted-foreground';
    case 'Tag':
      return 'border-status-amber/25 bg-status-amber-soft text-status-amber';
    case 'Verify':
      return 'border-brand-accent/30 bg-brand-accent/12 text-brand-accent';
    case 'Output':
      return 'border-status-orange/25 bg-status-orange-soft text-status-orange';
  }
}

// CSV Export
function escapeCsvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

export function exportAuditEventsToCsv(events: readonly AuditEvent[]): string {
  const headers = ['ID', 'Timestamp', 'Event Type', 'Title', 'Description', 'Actor', 'Metadata'];
  const rows = events.map((event) =>
    [
      event.id,
      event.timestamp,
      event.eventType,
      event.title,
      event.description,
      event.actor,
      event.metadata ?? '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
