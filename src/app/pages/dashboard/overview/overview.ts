/*
   Overview

   Placeholder overview page arranged on the dashboard layout's 12-column grid
   to validate layout spacing and widget placement for future ChainETL modules.
*/

// Imports
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';

interface WorkflowPlaceholder {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: string;
}

@Component({
  selector: 'app-overview',
  imports: [HlmCardImports],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Overview {
  // Vars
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
}
