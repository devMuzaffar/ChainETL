/*
   Ingest

   Placeholder ingest page arranged on the dashboard layout's 12-column grid
   to validate layout spacing and widget placement for ChainETL workflows.
*/

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AppCard } from '@app/components/dashboard/app-card/app-card';
import { PageHeader } from '@app/components/dashboard/page-header/page-header';
import { HlmButtonImports } from '@spartan-ng/helm/button';

// Types
interface WorkflowPlaceholder {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: string;
}

@Component({
  selector: 'app-ingest',
  imports: [AppCard, HlmButtonImports, PageHeader],
  templateUrl: './ingest.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ingest {
  // Vars
  readonly showGridClasses = signal(true);

  readonly workflows: readonly WorkflowPlaceholder[] = [
    {
      id: 'ingestion',
      title: 'Ingestion & Validation',
      description: 'Ingestion jobs, checksum checks, duplicate detection, and metadata validation.',
      status: 'Planned',
    },
    {
      id: 'eca-discovery',
      title: 'ECA Discovery Portal',
      description: 'Search processed threads and documents with Procore parent/child/preserved views.',
      status: 'Planned',
    },
    {
      id: 'extraction',
      title: 'Extraction Wizard',
      description: 'Configure evidence subsets, RSMF/PDF/.dat outputs, and conversation grouping.',
      status: 'Planned',
    },
    {
      id: 'audit-log',
      title: 'Audit Log',
      description: 'Chronological event trail with date, user, event type, target, and details.',
      status: 'Planned',
    },
  ];

  // Handlers
  toggleGridClasses(): void {
    this.showGridClasses.update((visible) => !visible);
  }
}
