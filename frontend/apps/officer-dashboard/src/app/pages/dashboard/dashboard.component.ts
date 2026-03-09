import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { IamApiService } from '../../services/iam-api.service';
import { AuditApiService } from '../../services/audit-api.service';
import { UserProfile } from '../../models/iam.models';
import { AuditEntry } from '../../models/audit.models';

interface RoleBreakdown {
  roleName: string;
  count: number;
  icon: string;
  color: string;
}

@Component({
  selector: 'officer-dashboard',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatTableModule, MatChipsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="page-title">Dashboard</h1>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <mat-card class="stat-card total-users">
        <mat-card-content>
          <div class="stat-content">
            <mat-icon class="stat-icon">people</mat-icon>
            <div>
              <div class="stat-value">{{ totalUsers() }}</div>
              <div class="stat-label">Total Users</div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      @for (role of roleBreakdowns(); track role.roleName) {
        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon" [style.color]="role.color">{{ role.icon }}</mat-icon>
              <div>
                <div class="stat-value">{{ role.count }}</div>
                <div class="stat-label">{{ role.roleName }}</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      }
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <button mat-raised-button color="primary" (click)="router.navigate(['/users'])">
        <mat-icon>person_add</mat-icon> Create User
      </button>
      <button mat-raised-button color="accent" (click)="router.navigate(['/audit'])">
        <mat-icon>history</mat-icon> View Audit Log
      </button>
    </div>

    <!-- Recent Audit Activity -->
    <mat-card class="recent-activity">
      <mat-card-header>
        <mat-card-title>Recent Audit Activity</mat-card-title>
        <span class="spacer"></span>
        <button mat-icon-button (click)="loadRecentAudit()">
          <mat-icon>refresh</mat-icon>
        </button>
      </mat-card-header>
      <mat-card-content>
        @if (loadingAudit()) {
          <div class="loading"><mat-spinner diameter="40" /></div>
        } @else if (recentAudit().length === 0) {
          <p class="empty-text">No recent audit entries found.</p>
        } @else {
          <table mat-table [dataSource]="recentAudit()" class="audit-table">
            <ng-container matColumnDef="occurredAt">
              <th mat-header-cell *matHeaderCellDef>Time</th>
              <td mat-cell *matCellDef="let e">{{ e.occurredAt | date:'short' }}</td>
            </ng-container>
            <ng-container matColumnDef="domain">
              <th mat-header-cell *matHeaderCellDef>Domain</th>
              <td mat-cell *matCellDef="let e">
                <span class="domain-chip" [class]="e.domain.toLowerCase()">{{ e.domain }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="actionType">
              <th mat-header-cell *matHeaderCellDef>Action</th>
              <td mat-cell *matCellDef="let e">{{ e.actionType }}</td>
            </ng-container>
            <ng-container matColumnDef="actorId">
              <th mat-header-cell *matHeaderCellDef>Actor</th>
              <td mat-cell *matCellDef="let e">{{ e.actorId }}</td>
            </ng-container>
            <ng-container matColumnDef="resourceId">
              <th mat-header-cell *matHeaderCellDef>Resource</th>
              <td mat-cell *matCellDef="let e">{{ e.resourceId }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="auditColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: auditColumns;"
                class="clickable-row" (click)="router.navigate(['/audit', row.id])"></tr>
          </table>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-title { color: #1a237e; margin: 0 0 24px; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .stat-card { transition: transform 0.15s; }
    .stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .stat-card.total-users { border-inline-start: 4px solid #1a237e; }
    .stat-content { display: flex; align-items: center; gap: 16px; }
    .stat-icon { font-size: 36px; width: 36px; height: 36px; color: #1a237e; }
    .stat-value { font-size: 1.8rem; font-weight: 700; color: #1a237e; }
    .stat-label { font-size: 0.85rem; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
    .quick-actions { display: flex; gap: 12px; margin-bottom: 24px; }
    .recent-activity { margin-bottom: 16px; }
    .spacer { flex: 1; }
    .loading { display: flex; justify-content: center; padding: 2rem; }
    .empty-text { text-align: center; color: #999; padding: 2rem; }
    .audit-table { width: 100%; }
    .clickable-row { cursor: pointer; }
    .clickable-row:hover { background: rgba(26, 35, 126, 0.04); }
    .domain-chip {
      padding: 2px 10px; border-radius: 12px; font-size: 0.75rem;
      font-weight: 600; text-transform: uppercase;
    }
    .domain-chip.case { background: #e3f2fd; color: #1565c0; }
    .domain-chip.payment { background: #e8f5e9; color: #2e7d32; }
    .domain-chip.iam { background: #f3e5f5; color: #6a1b9a; }
    .domain-chip.notification { background: #fff3e0; color: #e65100; }
    mat-card-header { display: flex; align-items: center; }
  `],
})
export class DashboardComponent implements OnInit {
  private readonly iamApi = inject(IamApiService);
  private readonly auditApi = inject(AuditApiService);
  readonly router = inject(Router);

  totalUsers = signal(0);
  roleBreakdowns = signal<RoleBreakdown[]>([]);
  recentAudit = signal<AuditEntry[]>([]);
  loadingUsers = signal(true);
  loadingAudit = signal(true);

  private readonly roleConfig: Record<string, { icon: string; color: string }> = {
    CITIZEN: { icon: 'person', color: '#2e7d32' },
    OFFICER: { icon: 'badge', color: '#1565c0' },
    SUPERVISOR: { icon: 'supervisor_account', color: '#e65100' },
    ADMIN: { icon: 'admin_panel_settings', color: '#6a1b9a' },
    SUPER_ADMIN: { icon: 'security', color: '#c62828' },
  };

  ngOnInit() {
    this.loadUsers();
    this.loadRecentAudit();
  }

  loadUsers() {
    this.loadingUsers.set(true);
    this.iamApi.listUsers(0, 1000).subscribe({
      next: (page) => {
        this.totalUsers.set(page.totalElements);
        const roleCounts: Record<string, number> = {};
        for (const user of page.content) {
          for (const role of user.roles) {
            roleCounts[role.roleName] = (roleCounts[role.roleName] || 0) + 1;
          }
        }
        const breakdowns: RoleBreakdown[] = Object.entries(this.roleConfig).map(([roleName, cfg]) => ({
          roleName,
          count: roleCounts[roleName] || 0,
          icon: cfg.icon,
          color: cfg.color,
        }));
        this.roleBreakdowns.set(breakdowns);
        this.loadingUsers.set(false);
      },
      error: () => this.loadingUsers.set(false),
    });
  }

  loadRecentAudit() {
    this.loadingAudit.set(true);
    this.auditApi.search({ page: 0, size: 10 }).subscribe({
      next: (page) => {
        this.recentAudit.set(page.content);
        this.loadingAudit.set(false);
      },
      error: () => this.loadingAudit.set(false),
    });
  }

  auditColumns = ['occurredAt', 'domain', 'actionType', 'actorId', 'resourceId'];
}
