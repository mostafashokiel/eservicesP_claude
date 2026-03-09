import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home.component').then(m => m.HomeComponent),
  },
  {
    path: 'my-applications',
    loadComponent: () =>
      import('./pages/my-applications/my-applications.component').then(m => m.MyApplicationsComponent),
  },
  {
    path: 'application/:id',
    loadComponent: () =>
      import('./pages/application-detail/application-detail.component').then(m => m.ApplicationDetailComponent),
  },
  {
    path: 'payments',
    loadComponent: () =>
      import('./pages/payments/payments.component').then(m => m.PaymentsComponent),
  },
];
