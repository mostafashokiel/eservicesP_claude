import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuditApiService } from '../../services/audit-api.service';
import { AuditEntry, AuditSearchParams, AuditStats } from '../../models/audit.models';

@Component({
  selector: 'officer-audit-log',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatTableModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDialogModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="page-title">Audit Log</h1>

    <!-- Filter Bar -->
    <mat-card class="filter-card">
      <mat-card-content>
        <div class="filter-row">
          <mat-form-field appearance="outline">
            <mat-label>Domain</mat-label>
            <mat-select [(ngModel)]="filters.domain">
              <mat-option [value]="undefined">All</mat-option>
              <mat-option value="case">Case</mat-option>
              <mat-option value="payment">Payment</mat-option>
              <mat-option value="iam">IAM</mat-option>
              <mat-option value="notification">Notification</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Action Type</mat-label>
            <input matInput [(ngModel)]="filters.actionType" placeholder="e.g. CREATE, UPDATE">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Actor ID</mat-label>
            <input matInput [(ngModel)]="filters.actorId" placeholder="Actor UUID">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Start Date</mat-label>
            <input matInput [(ngModel)]="filters.startDate" type="date">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>End Date</mat-label>
            <input matInput [(ngModel)]="filters.endDate" type="date">
          </mat-form-field>
        </div>
        <div class="filter-actions">
          <button mat-raised-button color="primary" (click)="search()">
            <mat-icon>search</mat-icon> Search
          </button>
          <button mat-button (click)="clearFilters()">
            <mat-icon>clear</mat-icon> Clear
          </button>
          <span class="spacer"></span>
          <button mat-stroked-button color="accent" (click)="exportResults()">
            <mat-icon>download</mat-icon> Export
          </button>
          <button mat-stroked-button (click)="showStats()">
            <mat-icon>bar_chart</mat-icon> Stats
          </button>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Stats Panel -->
    @if (statsVisible() && stats()) {
      <mat-card class="stats-card">
        <mat-card-header>
          <mat-card-title>Audit Statistics</mat-card-title>
          <span class="spacer"></span>
          <button mat-icon-button (click)="statsVisible.set(false)">
            <mat-icon>close</mat-icon>
          </button>
        </mat-card-header>
        <mat-card-content>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-value">{{ stats()!.totalEntries }}</span>
              <span class="stat-label">Total Entries</span>
            </div>
          </div>
          @if (stats()!.byDomain) {
            <h4>Entries by Domain</h4>
            <div class="breakdown-row">
              @for (entry of objectEntries(stats()!.byDomain); track entry[0]) {
                <div class="breakdown-item">
                  <span class="domain-chip" [class]="entry[0].toLowerCase()">{{ entry[0] }}</span>
                  <span class="breakdown-count">{{ entry[1] }}</span>
                </div>
              }
            </div>
          }
          @if (stats()!.byAction) {
            <h4>Entries by Action</h4>
            <div class="breakdown-row">
              @for (entry of objectEntries(stats()!.byAction); track entry[0]) {
                <div class="breakdown-item">
                  <span>{{ entry[0] }}</span>
                  <span class="breakdown-count">{{ entry[1] }}</span>
                </div>
              }
            </div>
          }
        </mat-card-content>
      </mat-card>
    }

    <!-- Results Table -->
    <mat-card>
      <mat-card-content>
        @if (loading()) {
          <div class="loading"><mat-spinner diameter="40" /></div>
        } @else if (entries().length === 0) {
          <p class="empty-text">No audit entries found. Adjust your filters and try again.</p>
        } @else {
          <table mat-table [dataSource]="entries()" class="audit-table">
            <ng-container matColumnDef="occurredAt">
              <th mat-header-cell *matHeaderCellDef>Date/Time</th>
              <td mat-cell *matCellDef="let e">{{ e.occurredAt | date:'short' }}</td>
            </ng-container>
            <ng-container matColumnDef="domain">
              <th mat-header-cell *matHeaderCellDef>Domain</th>
              <td mat-cell *matCellDef="let e">
                <span class="domain-chip" [class]="e.domain.toLowerCase()">{{ e.domain }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="actionType">
              <th mat-header-cell *matHeaderCellDef>Action Type</th>
              <td mat-cell *matCellDef="let e">{{ e.actionType }}</td>
            </ng-container>
            <ng-container matColumnDef="resourceId">
              <th mat-header-cell *matHeaderCellDef>Resource ID</th>
              <td mat-cell *matCellDef="let e" class="mono">{{ truncate(e.resourceId, 12) }}</td>
            </ng-container>
            <ng-container matColumnDef="actorId">
              <th mat-header-cell *matHeaderCellDef>Actor</th>
              <td mat-cell *matCellDef="let e">{{ truncate(e.actorId, 12) }}</td>
            </ng-container>
            <ng-container matColumnDef="entryHash">
              <th mat-header-cell *matHeaderCellDef>Hash</th>
              <td mat-cell *matCellDef="let e" class="mono">{{ truncate(e.entryHash, 12) }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
                class="clickable-row" (click)="viewEntry(row)"></tr>
          </table>

          <mat-paginator
            [length]="totalElements()"
            [pageSize]="pageSize"
            [pageIndex]="pageIndex()"
            [pageSizeOptions]="[10, 20, 50]"
            (page)="onPage($event)"
            showFirstLastButtons>
          </mat-paginator>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-title { color: #1a237e; margin: 0 0 24px; }
    .filter-card { margin-bottom: 16px; }
    .filter-row { display: flex; gap: 12px; flex-wrap: wrap; }
    .filter-row mat-form-field { flex: 1; min-width: 160px; }
    .filter-actions { display: flex; gap: 8px; align-items: center; }
    .spacer { flex: 1; }
    .stats-card { margin-bottom: 16px; border-inline-start: 4px solid #1a237e; }
    .stats-grid { display: flex; gap: 32px; padding: 12px 0; }
    .stat-item { display: flex; flex-direction: column; align-items: center; }
    .stat-value { font-size: 1.8rem; font-weight: 700; color: #1a237e; }
    .stat-label { font-size: 0.8rem; color: #666; text-transform: uppercase; }
    h4 { color: #37474f; margin: 16px 0 8px; }
    .breakdown-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .breakdown-item { display: flex; align-items: center; gap: 8px; }
    .breakdown-count { font-weight: 600; color: #1a237e; }
    .loading { display: flex; justify-content: center; padding: 2rem; }
    .empty-text { text-align: center; color: #999; padding: 2rem; }
    .audit-table { width: 100%; }
    .clickable-row { cursor: pointer; }
    .clickable-row:hover { background: rgba(26, 35, 126, 0.04); }
    .mono { font-family: monospace; font-size: 0.85rem; }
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
export class AuditLogComponent implements OnInit {
  private readonly api = inject(AuditApiService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  entries = signal<AuditEntry[]>([]);
  loading = signal(true);
  totalElements = signal(0);
  pageIndex = signal(0);
  pageSize = 20;

  stats = signal<AuditStats | null>(null);
  statsVisible = signal(false);

  filters: AuditSearchParams = {};

  displayedColumns = ['occurredAt', 'domain', 'actionType', 'resourceId', 'actorId', 'entryHash'];

  ngOnInit() {
    this.search();
  }

  search() {
    this.loading.set(true);
    this.pageIndex.set(0);
    this.loadEntries();
  }

  loadEntries() {
    const params: AuditSearchParams = {
      ...this.filters,
      page: this.pageIndex(),
      size: this.pageSize,
    };
    this.api.search(params).subscribe({
      next: (page) => {
        this.entries.set(page.content);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Failed to load audit entries. Is the Audit service running on port 8087?', 'Close', { duration: 5000 });
      },
    });
  }

  clearFilters() {
    this.filters = {};
    this.search();
  }

  showStats() {
    this.api.getStats().subscribe({
      next: (s) => {
        this.stats.set(s);
        this.statsVisible.set(true);
      },
      error: () => {
        this.snackBar.open('Failed to load audit statistics.', 'Close', { duration: 3000 });
      },
    });
  }

  exportResults() {
    this.api.export({
      domain: this.filters.domain,
      actionType: this.filters.actionType,
      resourceId: this.filters.resourceId,
      actorId: this.filters.actorId,
      startDate: this.filters.startDate,
      endDate: this.filters.endDate,
    }).subscribe({
      next: (data) => {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.snackBar.open('Audit log exported successfully.', 'Close', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Failed to export audit log.', 'Close', { duration: 3000 });
      },
    });
  }

  viewEntry(entry: AuditEntry) {
    this.router.navigate(['/audit', entry.id]);
  }

  onPage(event: PageEvent) {
    this.pageIndex.set(event.pageIndex);
    this.pageSize = event.pageSize;
    this.loadEntries();
  }

  truncate(value: string, length: number): string {
    if (!value) return '';
    return value.length > length ? value.substring(0, length) + '...' : value;
  }

  objectEntries(obj: Record<string, number>): [string, number][] {
    return Object.entries(obj || {});
  }
}
