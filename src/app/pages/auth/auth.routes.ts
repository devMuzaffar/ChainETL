/*
  Auth Routes
*/

// Imports
import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'login',
    },
    {
        path: 'login',
        title: 'Sign in — ChainETL',
        loadComponent: () => import('./login/login').then((m) => m.Login),
    },
];
