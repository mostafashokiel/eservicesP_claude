import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'admin-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatSidenavModule, MatListModule,
  ],
  template: `
    <div class="admin-layout">
      <mat-toolbar color="primary" class="admin-toolbar">
        <mat-icon>settings_applications</mat-icon>
        <span class="toolbar-title">eServices Admin Studio</span>
        <span class="toolbar-spacer"></span>
        <span class="toolbar-env">Sprint 3 — White Label Studio</span>
      </mat-toolbar>

      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav mode="side" opened class="sidenav">
          <mat-nav-list>
            <a mat-list-item routerLink="/services" routerLinkActive="active-link">
              <mat-icon matListItemIcon>list_alt</mat-icon>
              <span matListItemTitle>Service Catalog</span>
            </a>
            <a mat-list-item routerLink="/builder" routerLinkActive="active-link">
              <mat-icon matListItemIcon>build</mat-icon>
              <span matListItemTitle>Service Builder</span>
            </a>
            <a mat-list-item routerLink="/preview" routerLinkActive="active-link">
              <mat-icon matListItemIcon>preview</mat-icon>
              <span matListItemTitle>Form Preview</span>
            </a>
            <a mat-list-item routerLink="/fee-approvals" routerLinkActive="active-link">
              <mat-icon matListItemIcon>approval</mat-icon>
              <span matListItemTitle>Fee Approvals</span>
            </a>
          </mat-nav-list>
        </mat-sidenav>

        <mat-sidenav-content class="main-content">
          <router-outlet />
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .admin-layout { display: flex; flex-direction: column; height: 100vh; }
    .admin-toolbar { position: sticky; top: 0; z-index: 100; }
    .toolbar-title { margin-inline-start: 8px; font-size: 1.1rem; }
    .toolbar-spacer { flex: 1; }
    .toolbar-env { font-size: 0.8rem; opacity: 0.8; }
    .sidenav-container { flex: 1; }
    .sidenav { width: 220px; }
    .main-content { padding: 24px; background: #fafafa; }
    .active-link { background: rgba(63, 81, 181, 0.08); }
  `],
})
export class AppComponent {
  title = 'eServices Admin Studio';
}
