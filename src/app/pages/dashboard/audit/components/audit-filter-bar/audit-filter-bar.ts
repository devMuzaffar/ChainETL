/*
   Audit Filter Bar

   Single-row responsive filter toolbar inside `<app-card>` with User select
   on the left, Event Type select, and Spartan Date Pickers for From/To dates.
*/

import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import { AuditEventTypeFilter } from '@app/core/models/audit.models';
import { AUDIT_EVENT_TYPE_OPTIONS } from '@app/pages/dashboard/audit/data/audit.data';
import { HlmDatePickerImports } from '@spartan-ng/helm/date-picker';
import { HlmSelectImports } from '@spartan-ng/helm/select';

// Helpers
function parseLocalDate(value: string): Date | undefined {
  if (!value) return undefined;
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return undefined;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function toLocalIsoDate(date: Date | null): string {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Component({
  selector: 'app-audit-filter-bar',
  imports: [AppCard, HlmDatePickerImports, HlmSelectImports],
  templateUrl: './audit-filter-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class AuditFilterBar {
  // Vars
  readonly fromDate = input.required<string>();
  readonly toDate = input.required<string>();
  readonly actorFilter = input.required<string>();
  readonly eventTypeFilter = input.required<AuditEventTypeFilter>();
  readonly actors = input.required<readonly string[]>();

  readonly fromDateChanged = output<string>();
  readonly toDateChanged = output<string>();
  readonly actorChanged = output<string>();
  readonly eventTypeChanged = output<AuditEventTypeFilter>();

  readonly eventTypeOptions = AUDIT_EVENT_TYPE_OPTIONS;

  readonly actorItemToString = (value: string): string =>
    value === 'ALL' ? 'All users' : value;

  readonly eventTypeItemToString = (value: AuditEventTypeFilter): string =>
    this.eventTypeOptions.find((option) => option.value === value)?.label ?? value;

  readonly formatPickerDate = (date: Date): string =>
    new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);

  // Derived
  readonly selectedFromDate = computed(() => parseLocalDate(this.fromDate()));
  readonly selectedToDate = computed(() => parseLocalDate(this.toDate()));

  // Handlers
  onActorChange(value: string | string[] | null | undefined): void {
    if (typeof value === 'string') {
      this.actorChanged.emit(value);
    }
  }

  onEventTypeChange(
    value: AuditEventTypeFilter | AuditEventTypeFilter[] | null | undefined,
  ): void {
    if (typeof value === 'string') {
      this.eventTypeChanged.emit(value);
    }
  }

  onFromDateChange(date: Date | null): void {
    this.fromDateChanged.emit(toLocalIsoDate(date));
  }

  onToDateChange(date: Date | null): void {
    this.toDateChanged.emit(toLocalIsoDate(date));
  }
}
