/*
   Table Pagination

   Reusable Spartan pagination footer showing the visible entry count on the
   left and icon-only previous/next navigation with numbered pages on the right.
*/

import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { HlmPaginationImports, createPageArray } from '@spartan-ng/helm/pagination';

@Component({
  selector: 'app-table-pagination',
  imports: [HlmPaginationImports],
  templateUrl: './table-pagination.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class TablePagination {
  // Vars
  readonly totalItems = input.required<number>();
  readonly shownCount = input.required<number>();
  readonly pageSize = input<number>(5);
  readonly maxSize = input<number>(5);
  readonly ariaLabel = input<string>('Table pagination');
  readonly currentPage = model<number>(1);

  // Derived
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));
  readonly safeCurrentPage = computed(() => Math.min(Math.max(1, this.currentPage()), this.totalPages()));
  readonly isFirstPage = computed(() => this.safeCurrentPage() <= 1);
  readonly isLastPage = computed(() => this.safeCurrentPage() >= this.totalPages());

  readonly pages = computed(() =>
    createPageArray(this.safeCurrentPage(), this.pageSize(), this.totalItems(), this.maxSize()),
  );

  // Handlers
  goToPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(clamped);
  }

  previousPage(): void {
    if (!this.isFirstPage()) {
      this.currentPage.set(this.safeCurrentPage() - 1);
    }
  }

  nextPage(): void {
    if (!this.isLastPage()) {
      this.currentPage.set(this.safeCurrentPage() + 1);
    }
  }
}
