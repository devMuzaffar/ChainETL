/*
   App Routes
*/

// Imports
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { AuthLayout } from './layouts/auth/auth-layout';
import { DashboardLayout } from './layouts/dashboard/dashboard-layout';

export const routes: Routes = [
  {
    path: 'auth',
    component: AuthLayout,
    loadChildren: () => import('./pages/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    component: DashboardLayout,
    // canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'overview',
  },
];
