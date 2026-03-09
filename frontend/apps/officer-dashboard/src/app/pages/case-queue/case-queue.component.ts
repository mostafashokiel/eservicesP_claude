import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { FormsModule } from '@angular/forms';
import { CaseApiService } from '../../services/case-api.service';
import { CaseApplication, CaseStatistics, CaseStatus } from '../../models/case.models';

@Component({
  selector: 'officer-case-queue',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatProgressSpinnerModule, MatSelectModule, MatFormFieldModule, MatTableModule,
    MatPaginatorModule, FormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="page-title">Case Queue</h1>

    <!-- Statistics Cards -->
    @if (stats()) {
      <div class="stats-row">
        <mat-card class="stat-card" (click)="filterBy('SUBMITTED')">
          <div class="stat-value submitted">{{ stats()!.submitted }}</div>
          <div class="stat-label">Submitted</div>
        </mat-card>
        <mat-card class="stat-card" (click)="filterBy('UNDER_REVIEW')">
          <div class="stat-value review">{{ stats()!.underReview }}</div>
          <div class="stat-label">Under Review</div>
        </mat-card>
        <mat-card class="stat-card" (click)="filterBy('APPROVED')">
          <div class="stat-value approved">{{ stats()!.approved }}</div>
          <div class="stat-label">Approved</div>
        </mat-card>
        <mat-card class="stat-card" (click)="filterBy('REJECTED')">
          <div class="stat-value rejected">{{ stats()!.rejected }}</div>
          <div class="stat-label">Rejected</div>
        </mat-card>
        <mat-card class="stat-card" (click)="filterBy('RETURNED')">
          <div class="stat-value returned">{{ stats()!.returned }}</div>
          <div class="stat-label">Returned</div>
        </mat-card>
        <mat-card class="stat-card total" (click)="filterBy(undefined)">
          <div class="stat-value">{{ stats()!.total }}</div>
          <div class="stat-label">Total</div>
        </mat-card>
      </div>
    }

    <!-- Filters -->
    <div class="filter-row">
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Filter by Status</mat-label>
        <mat-select [(ngModel)]="selectedStatus" (selectionChange)="loadCases()">
          <mat-option [value]="undefined">All Statuses</mat-option>
          <mat-option value="DRAFT">Draft</mat-option>
          <mat-option value="SUBMITTED">Submitted</mat-option>
          <mat-option value="UNDER_REVIEW">Under Review</mat-option>
          <mat-option value="APPROVED">Approved</mat-option>
          <mat-option value="REJECTED">Rejected</mat-option>
          <mat-option value="RETURNED">Returned</mat-option>
          <mat-option value="CANCELLED">Cancelled</mat-option>
        </mat-select>
      </mat-form-field>
      <button mat-raised-button color="primary" (click)="loadCases()">
        <mat-icon>refresh</mat-icon> Refresh
      </button>
    </div>

    <!-- Case Table -->
    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (cases().length === 0) {
      <mat-card class="empty">
        <mat-card-content>
          <mat-icon>inbox</mat-icon>
          <p>No cases found.</p>
        </mat-card-content>
      </mat-card>
    } @else {
      <table mat-table [dataSource]="cases()" class="case-table">
        <ng-container matColumnDef="referenceNumber">
          <th mat-header-cell *matHeaderCellDef>Reference</th>
          <td mat-cell *matCellDef="let c">
            <a class="ref-link" (click)="openCase(c.id)">{{ c.referenceNumber }}</a>
          </td>
        </ng-container>
        <ng-container matColumnDef="applicantName">
          <th mat-header-cell *matHeaderCellDef>Applicant</th>
          <td mat-cell *matCellDef="let c">{{ c.applicantName }}</td>
        </ng-container>
        <ng-container matColumnDef="serviceNameEn">
          <th mat-header-cell *matHeaderCellDef>Service</th>
          <td mat-cell *matCellDef="let c">{{ c.serviceNameEn }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let c">
            <span class="status-chip" [class]="c.status.toLowerCase()">{{ formatStatus(c.status) }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="priority">
          <th mat-header-cell *matHeaderCellDef>Priority</th>
          <td mat-cell *matCellDef="let c">
            <span class="priority" [class]="c.priority.toLowerCase()">{{ c.priority }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="submittedAt">
          <th mat-header-cell *matHeaderCellDef>Submitted</th>
          <td mat-cell *matCellDef="let c">{{ c.submittedAt ? (c.submittedAt | date:'short') : '—' }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let c">
            <button mat-icon-button color="primary" (click)="openCase(c.id)" matTooltip="View Details">
              <mat-icon>visibility</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="case-row" (click)="openCase(row.id)"></tr>
      </table>

      <mat-paginator
        [length]="totalElements()"
        [pageSize]="pageSize"
        [pageIndex]="pageIndex"
        [pageSizeOptions]="[10, 20, 50]"
        (page)="onPage($event)"
        showFirstLastButtons>
      </mat-paginator>
    }
  `,
  styles: [`
    .page-title { color: #1a237e; margin: 0 0 16px; }
    .stats-row { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
    .stat-card { cursor: pointer; text-align: center; min-width: 120px; flex: 1; transition: transform 0.15s; }
    .stat-card:hover { transform: translateY(-2px); }
    .stat-value { font-size: 2rem; font-weight: 700; }
    .stat-value.submitted { color: #1565c0; }
    .stat-value.review { color: #e65100; }
    .stat-value.approved { color: #2e7d32; }
    .stat-value.rejected { color: #c62828; }
    .stat-value.returned { color: #6a1b9a; }
    .stat-label { font-size: 0.85rem; color: #666; }
    .total { background: #e8eaf6; }
    .filter-row { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; }
    .filter-field { min-width: 200px; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .empty { text-align: center; padding: 3rem; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: #bdbdbd; }
    .case-table { width: 100%; }
    .case-row { cursor: pointer; }
    .case-row:hover { background: #f5f5f5; }
    .ref-link { color: #1565c0; font-weight: 600; cursor: pointer; text-decoration: none; }
    .ref-link:hover { text-decoration: underline; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .status-chip.draft { background: #e0e0e0; color: #424242; }
    .status-chip.submitted { background: #e3f2fd; color: #1565c0; }
    .status-chip.under_review { background: #fff3e0; color: #e65100; }
    .status-chip.approved { background: #e8f5e9; color: #2e7d32; }
    .status-chip.rejected { background: #fce4ec; color: #c62828; }
    .status-chip.returned { background: #f3e5f5; color: #6a1b9a; }
    .status-chip.cancelled { background: #efebe9; color: #4e342e; }
    .priority.urgent { color: #c62828; font-weight: 700; }
    .priority.high { color: #e65100; font-weight: 600; }
    .priority.normal { color: #666; }
    .priority.low { color: #9e9e9e; }
  `],
})
export class CaseQueueComponent implements OnInit {
  private readonly api = inject(CaseApiService);
  readonly router = inject(Router);

  cases = signal<CaseApplication[]>([]);
  stats = signal<CaseStatistics | null>(null);
  loading = signal(true);
  totalElements = signal(0);

  displayedColumns = ['referenceNumber', 'applicantName', 'serviceNameEn', 'status', 'priority', 'submittedAt', 'actions'];
  selectedStatus: CaseStatus | undefined;
  pageSize = 20;
  pageIndex = 0;

  ngOnInit() {
    this.loadStats();
    this.loadCases();
  }

  loadStats() {
    this.api.getStatistics().subscribe(s => this.stats.set(s));
  }

  loadCases() {
    this.loading.set(true);
    this.api.listCases(this.selectedStatus, this.pageIndex, this.pageSize).subscribe({
      next: (page) => {
        this.cases.set(page.content);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  filterBy(status: CaseStatus | undefined) {
    this.selectedStatus = status;
    this.pageIndex = 0;
    this.loadCases();
  }

  onPage(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadCases();
  }

  openCase(id: string) {
    this.router.navigate(['/case', id]);
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }
}
