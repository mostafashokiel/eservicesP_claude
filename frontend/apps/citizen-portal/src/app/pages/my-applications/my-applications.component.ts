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
import { FormsModule } from '@angular/forms';
import { CaseApiService } from '../../services/case-api.service';
import { CaseApplication, CaseStatus } from '../../models/case.models';

const MOCK_APPLICANT_ID = '22222222-2222-2222-2222-222222222222';

@Component({
  selector: 'citizen-my-applications',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatProgressSpinnerModule, MatSelectModule, MatFormFieldModule, FormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="page-title">My Applications</h1>

    <div class="filter-row">
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Filter by Status</mat-label>
        <mat-select [(ngModel)]="selectedStatus" (selectionChange)="load()">
          <mat-option [value]="undefined">All</mat-option>
          <mat-option value="SUBMITTED">Submitted</mat-option>
          <mat-option value="UNDER_REVIEW">Under Review</mat-option>
          <mat-option value="APPROVED">Approved</mat-option>
          <mat-option value="REJECTED">Rejected</mat-option>
          <mat-option value="RETURNED">Returned</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (cases().length === 0) {
      <mat-card class="empty">
        <mat-card-content>
          <mat-icon>folder_open</mat-icon>
          <p>No applications found.</p>
        </mat-card-content>
      </mat-card>
    } @else {
      <div class="app-list">
        @for (c of cases(); track c.id) {
          <mat-card class="app-card" (click)="router.navigate(['/application', c.id])">
            <mat-card-content>
              <div class="app-header">
                <div>
                  <strong class="ref">{{ c.referenceNumber }}</strong>
                  <span class="svc-name">{{ c.serviceNameEn }}</span>
                </div>
                <span class="status-chip" [class]="c.status.toLowerCase()">{{ formatStatus(c.status) }}</span>
              </div>
              <div class="app-meta">
                Submitted: {{ c.submittedAt ? (c.submittedAt | date:'mediumDate') : 'Not yet' }}
                @if (c.decidedAt) {
                  &middot; Decided: {{ c.decidedAt | date:'mediumDate' }}
                }
              </div>
              @if (c.decisionReason) {
                <p class="decision">{{ c.decisionReason }}</p>
              }
              <!-- Mini timeline -->
              <div class="mini-timeline">
                <div class="step" [class.done]="isStepDone(c, 'SUBMITTED')">
                  <div class="dot"></div><span>Submitted</span>
                </div>
                <div class="connector" [class.done]="isStepDone(c, 'UNDER_REVIEW')"></div>
                <div class="step" [class.done]="isStepDone(c, 'UNDER_REVIEW')">
                  <div class="dot"></div><span>Reviewing</span>
                </div>
                <div class="connector" [class.done]="isStepDone(c, 'APPROVED') || isStepDone(c, 'REJECTED')"></div>
                <div class="step" [class.done]="isStepDone(c, 'APPROVED') || isStepDone(c, 'REJECTED')">
                  <div class="dot"></div><span>Decision</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        }
      </div>
    }
  `,
  styles: [`
    .page-title { color: #00695c; margin: 0 0 16px; }
    .filter-row { margin-bottom: 16px; }
    .filter-field { min-width: 200px; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .empty { text-align: center; padding: 3rem; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: #bdbdbd; }
    .app-list { display: flex; flex-direction: column; gap: 12px; }
    .app-card { cursor: pointer; transition: transform 0.15s; border-inline-start: 4px solid #00695c; }
    .app-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .app-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .ref { color: #00695c; font-size: 1.05rem; }
    .svc-name { color: #666; margin-inline-start: 12px; }
    .app-meta { font-size: 0.85rem; color: #999; }
    .decision { font-style: italic; color: #555; margin: 4px 0; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .status-chip.submitted { background: #e3f2fd; color: #1565c0; }
    .status-chip.under_review { background: #fff3e0; color: #e65100; }
    .status-chip.approved { background: #e8f5e9; color: #2e7d32; }
    .status-chip.rejected { background: #fce4ec; color: #c62828; }
    .status-chip.returned { background: #f3e5f5; color: #6a1b9a; }
    .mini-timeline { display: flex; align-items: center; margin-top: 12px; gap: 4px; }
    .step { display: flex; align-items: center; gap: 4px; color: #bdbdbd; }
    .step.done { color: #00695c; }
    .step .dot { width: 12px; height: 12px; border-radius: 50%; background: #e0e0e0; }
    .step.done .dot { background: #00695c; }
    .connector { flex: 1; height: 2px; background: #e0e0e0; min-width: 20px; }
    .connector.done { background: #00695c; }
    .step span { font-size: 0.75rem; }
  `],
})
export class MyApplicationsComponent implements OnInit {
  private readonly api = inject(CaseApiService);
  readonly router = inject(Router);

  cases = signal<CaseApplication[]>([]);
  loading = signal(true);
  selectedStatus: CaseStatus | undefined;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.listMyApplications(MOCK_APPLICANT_ID, this.selectedStatus).subscribe({
      next: (page) => { this.cases.set(page.content); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  isStepDone(c: CaseApplication, step: string): boolean {
    const order: Record<string, number> = { DRAFT: 0, SUBMITTED: 1, UNDER_REVIEW: 2, APPROVED: 3, REJECTED: 3, RETURNED: 2 };
    return (order[c.status] || 0) >= (order[step] || 0);
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }
}
