/*
   Dashboard Routes
*/

// Imports
import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'overview',
  },
  {
    path: 'overview',
    title: 'Overview — ChainETL',
    loadComponent: () => import('./overview/overview').then((m) => m.Overview),
  },
];
