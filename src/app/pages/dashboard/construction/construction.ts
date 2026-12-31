/*
   Construction

   Master-detail Construction ESI workspace displaying structured Procore and
   Primavera P6 records on the left and a Parent, Child, and Preserved
   File-Triplet inspector with client-side SHA-256 verification on the right.
*/

import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { PageHeader } from '@app/components/dashboard/page-header/page-header';
import {
  ConstructionSourceFilter,
  ConstructionTypeFilter,
} from '@app/core/models/construction.models';
import { ConstructionStore } from '@app/core/stores/construction.store';
import { ConstructionRecordList } from '@app/pages/dashboard/construction/components/construction-record-list/construction-record-list';
import { ConstructionTripletInspector } from '@app/pages/dashboard/construction/components/construction-triplet-inspector/construction-triplet-inspector';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-construction',
  imports: [
    NgIcon,
    PageHeader,
    ConstructionRecordList,
    ConstructionTripletInspector,
    HlmAlertImports,
    HlmButtonImports,
  ],
  providers: [provideIcons({ lucideX })],
  templateUrl: './construction.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Construction {
  // Vars
  private readonly store = inject(ConstructionStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly searchInputValue = signal('');
  readonly searchQuery = signal('');
  readonly sourceFilter = signal<ConstructionSourceFilter>('ALL');
  readonly typeFilter = signal<ConstructionTypeFilter>('ALL');

  // Derived
  readonly records = this.store.records;
  readonly selectedRecord = this.store.selectedRecord;
  readonly selectedRecordId = this.store.selectedRecordId;
  readonly exportCount = this.store.exportCount;
  readonly exportNotice = this.store.exportNotice;

  readonly filteredRecords = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const source = this.sourceFilter();
    const type = this.typeFilter();

    return this.records().filter((record) => {
      if (source !== 'ALL' && record.source !== source) return false;
      if (type !== 'ALL' && record.recordType !== type) return false;
      if (!query) return true;

      return (
        record.id.toLowerCase().includes(query) ||
        record.title.toLowerCase().includes(query) ||
        record.custodian.toLowerCase().includes(query) ||
        record.sourceJobId.toLowerCase().includes(query) ||
        record.parent.specSection.toLowerCase().includes(query) ||
        record.child.summaryText.toLowerCase().includes(query)
      );
    });
  });

  constructor() {
    this.searchInput$
      .pipe(debounceTime(250), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchQuery.set(value));
  }

  // Handlers
  onSearchChange(value: string): void {
    this.searchInputValue.set(value);
    this.searchInput$.next(value);
  }

  setSourceFilter(value: ConstructionSourceFilter): void {
    this.sourceFilter.set(value);
  }

  setTypeFilter(value: ConstructionTypeFilter): void {
    this.typeFilter.set(value);
  }

  clearFilters(): void {
    this.searchInputValue.set('');
    this.searchQuery.set('');
    this.sourceFilter.set('ALL');
    this.typeFilter.set('ALL');
  }

  selectRecord(recordId: string): void {
    this.store.selectRecord(recordId);
  }

  toggleExport(recordId: string): void {
    this.store.toggleExport(recordId);
  }

  verifyIntegrity(recordId: string): void {
    void this.store.verifyIntegrity(recordId);
  }

  toggleSimulateTamper(recordId: string): void {
    void this.store.toggleSimulateTamper(recordId);
  }

  proceedToExport(): void {
    this.store.proceedToExport();
  }

  dismissExportNotice(): void {
    this.store.clearExportNotice();
  }
}
