import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'citizen-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="citizen-toolbar">
      <mat-icon>public</mat-icon>
      <span class="toolbar-title">eServices Portal</span>
      <span class="toolbar-spacer"></span>
      <a mat-button routerLink="/home" routerLinkActive="active">Home</a>
      <a mat-button routerLink="/my-applications" routerLinkActive="active">My Applications</a>
      <a mat-button routerLink="/payments" routerLinkActive="active">Payments</a>
    </mat-toolbar>
    <div class="content">
      <router-outlet />
    </div>
  `,
  styles: [`
    .citizen-toolbar { background: #00695c; }
    .toolbar-title { margin-inline-start: 8px; font-size: 1.1rem; }
    .toolbar-spacer { flex: 1; }
    .content { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .active { background: rgba(255,255,255,0.1); }
  `],
})
export class AppComponent {
  title = 'eServices Citizen Portal';
}
