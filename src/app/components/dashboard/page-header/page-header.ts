/*
   Page Header

   Reusable dashboard header displaying a required title, optional subtitle,
   and projected action controls pinned to the far right.
*/

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class PageHeader {
  // Vars
  readonly title = input.required<string>();
  readonly subTitle = input<string>('');
}
