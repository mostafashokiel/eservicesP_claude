import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./pages/users/users.component').then(m => m.UsersComponent),
  },
  {
    path: 'users/:id',
    loadComponent: () =>
      import('./pages/user-detail/user-detail.component').then(m => m.UserDetailComponent),
  },
  {
    path: 'audit',
    loadComponent: () =>
      import('./pages/audit-log/audit-log.component').then(m => m.AuditLogComponent),
  },
  {
    path: 'audit/:id',
    loadComponent: () =>
      import('./pages/audit-detail/audit-detail.component').then(m => m.AuditDetailComponent),
  },
  {
    path: 'queue',
    loadComponent: () =>
      import('./pages/case-queue/case-queue.component').then(m => m.CaseQueueComponent),
  },
  {
    path: 'my-cases',
    loadComponent: () =>
      import('./pages/case-queue/case-queue.component').then(m => m.CaseQueueComponent),
  },
  {
    path: 'case/:id',
    loadComponent: () =>
      import('./pages/case-detail/case-detail.component').then(m => m.CaseDetailComponent),
  },
];
