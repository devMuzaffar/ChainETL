/*
   Dashboard Routes
*/

import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'ingest',
  },
  {
    path: 'ingest',
    title: 'Ingest — ChainETL',
    loadComponent: () => import('./ingest/ingest').then((m) => m.Ingest),
  },
];
