import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'officer-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatSidenavModule, MatListModule,
  ],
  template: `
    <div class="officer-layout">
      <mat-toolbar color="primary" class="officer-toolbar">
        <mat-icon>gavel</mat-icon>
        <span class="toolbar-title">eServices Officer Dashboard</span>
        <span class="toolbar-spacer"></span>
        <a mat-button routerLink="/dashboard" routerLinkActive="active-nav">
          <mat-icon>dashboard</mat-icon> Dashboard
        </a>
        <a mat-button routerLink="/users" routerLinkActive="active-nav">
          <mat-icon>people</mat-icon> Users
        </a>
        <a mat-button routerLink="/audit" routerLinkActive="active-nav">
          <mat-icon>history</mat-icon> Audit Log
        </a>
        <a mat-button routerLink="/queue" routerLinkActive="active-nav">
          <mat-icon>inbox</mat-icon> Cases
        </a>
      </mat-toolbar>

      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav mode="side" opened class="sidenav">
          <mat-nav-list>
            <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>
            <a mat-list-item routerLink="/users" routerLinkActive="active-link">
              <mat-icon matListItemIcon>people</mat-icon>
              <span matListItemTitle>Users</span>
            </a>
            <a mat-list-item routerLink="/audit" routerLinkActive="active-link">
              <mat-icon matListItemIcon>history</mat-icon>
              <span matListItemTitle>Audit Log</span>
            </a>
            <mat-divider></mat-divider>
            <a mat-list-item routerLink="/queue" routerLinkActive="active-link">
              <mat-icon matListItemIcon>inbox</mat-icon>
              <span matListItemTitle>Case Queue</span>
            </a>
            <a mat-list-item routerLink="/my-cases" routerLinkActive="active-link">
              <mat-icon matListItemIcon>assignment_ind</mat-icon>
              <span matListItemTitle>My Cases</span>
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
    .officer-layout { display: flex; flex-direction: column; height: 100vh; }
    .officer-toolbar { position: sticky; top: 0; z-index: 100; background: #1a237e; }
    .toolbar-title { margin-inline-start: 8px; font-size: 1.1rem; }
    .toolbar-spacer { flex: 1; }
    .active-nav { background: rgba(255, 255, 255, 0.12); }
    .sidenav-container { flex: 1; }
    .sidenav { width: 220px; }
    .main-content { padding: 24px; background: #fafafa; }
    .active-link { background: rgba(26, 35, 126, 0.08); }
  `],
})
export class AppComponent {
  title = 'eServices Officer Dashboard';
}
