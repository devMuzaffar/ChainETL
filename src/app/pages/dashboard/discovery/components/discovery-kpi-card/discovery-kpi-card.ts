/*
   Discovery KPI Card

   Displays a single read-only discovery metric using `<app-card>`, a semantic
   icon badge, and muted footer description matching Ingest Queue KPI cards.
*/

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { AppCard } from '@app/components/dashboard/app-card/app-card';

@Component({
  selector: 'app-discovery-kpi-card',
  imports: [NgIcon, AppCard],
  templateUrl: './discovery-kpi-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full',
  },
})
export class DiscoveryKpiCard {
  // Vars
  readonly title = input.required<string>();
  readonly value = input.required<number>();
  readonly description = input.required<string>();
  readonly icon = input.required<string>();
  readonly iconClass = input<string>('bg-secondary text-foreground');
  readonly valueClass = input<string>('text-foreground');
}
