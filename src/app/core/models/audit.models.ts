/*
   Audit Models

   TypeScript types for ChainETL's plain-language audit trail, filter options,
   and date-grouped feed sections displayed on the Audit Log page.
*/

// Types
export type AuditEventType = 'Session' | 'Job' | 'Filter' | 'Tag' | 'Verify' | 'Output';
export type AuditEventTypeFilter = 'ALL' | AuditEventType;

export interface AuditFilterOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface AuditEvent {
  readonly id: string;
  readonly eventType: AuditEventType;
  readonly title: string;
  readonly description: string;
  readonly actor: string;
  readonly metadata?: string;
  readonly timestamp: string;
}

export interface AuditDateGroup {
  readonly dateKey: string;
  readonly dateLabel: string;
  readonly events: readonly AuditEvent[];
}
