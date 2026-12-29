/*
   App Card

   Reusable Spartan card wrapper with required title, optional subtitle,
   projected `[cardAction]` header slot, and default content projection.
*/

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  selector: 'app-card',
  imports: [HlmCardImports],
  templateUrl: './app-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full',
  },
})
export class AppCard {
  // Vars
  readonly title = input.required<string>();
  readonly subTitle = input<string>('');
}
