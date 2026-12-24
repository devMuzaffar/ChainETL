/*
   App Routes
*/

// Imports
import { Routes } from '@angular/router';
import { AuthLayout } from './layouts/auth/auth-layout';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'auth/login',
  },
  {
    path: 'auth',
    component: AuthLayout,
    loadChildren: () => import('./pages/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'auth/login',
  },
];
