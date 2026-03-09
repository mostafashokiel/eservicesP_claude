import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', redirectTo: 'services', pathMatch: 'full' },
  {
    path: 'services',
    loadComponent: () =>
      import('./pages/service-list/service-list.component').then(m => m.ServiceListComponent),
  },
  {
    path: 'builder',
    loadComponent: () =>
      import('./pages/service-builder/service-builder.component').then(m => m.ServiceBuilderComponent),
  },
  {
    path: 'builder/:id',
    loadComponent: () =>
      import('./pages/service-builder/service-builder.component').then(m => m.ServiceBuilderComponent),
  },
  {
    path: 'preview',
    loadComponent: () =>
      import('./pages/form-preview/form-preview.component').then(m => m.FormPreviewComponent),
  },
  {
    path: 'preview/:id',
    loadComponent: () =>
      import('./pages/form-preview/form-preview.component').then(m => m.FormPreviewComponent),
  },
  {
    path: 'versions/:id',
    loadComponent: () =>
      import('./pages/version-history/version-history.component').then(m => m.VersionHistoryComponent),
  },
  {
    path: 'fee-approvals',
    loadComponent: () =>
      import('./pages/fee-approvals/fee-approvals.component').then(m => m.FeeApprovalsComponent),
  },
];
