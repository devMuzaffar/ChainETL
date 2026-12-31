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
  {
    path: 'discovery',
    title: 'Discovery — ChainETL',
    loadComponent: () => import('./discovery/discovery').then((m) => m.Discovery),
  },
  {
    path: 'construction',
    title: 'Construction — ChainETL',
    loadComponent: () => import('./construction/construction').then((m) => m.Construction),
  },
  {
    path: 'export',
    title: 'Export — ChainETL',
    loadComponent: () => import('./export/export').then((m) => m.ExportPage),
  },
  {
    path: 'audit',
    title: 'Audit Log — ChainETL',
    loadComponent: () => import('./audit/audit').then((m) => m.Audit),
  },
];
