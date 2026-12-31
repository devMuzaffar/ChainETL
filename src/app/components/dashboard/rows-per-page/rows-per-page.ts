/*
   Rows Per Page

   Reusable Spartan select control pairing a "Show" label with configurable
   page-size options (defaulting to 5, 10, 50, and 100 rows).
*/

import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { HlmSelectImports } from '@spartan-ng/helm/select';

// Constants
const DEFAULT_PAGE_SIZE_OPTIONS: readonly number[] = [5, 10, 50, 100];

@Component({
  selector: 'app-rows-per-page',
  imports: [HlmSelectImports],
  templateUrl: './rows-per-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex items-center gap-2',
  },
})
export class RowsPerPage {
  // Vars
  readonly options = input<readonly number[]>(DEFAULT_PAGE_SIZE_OPTIONS);
  readonly showLabel = input<boolean>(true);
  readonly compact = input<boolean>(false);
  readonly value = model<number>(5);

  readonly itemToString = (size: number): string => (this.compact() ? `${size}` : `${size} rows`);

  // Handlers
  onValueChange(next: number | number[] | null | undefined): void {
    if (typeof next === 'number' && next > 0) {
      this.value.set(next);
    }
  }
}
