import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { CaseApiService } from '../../services/case-api.service';
import { CaseApplication, CaseNote } from '../../models/case.models';

@Component({
  selector: 'citizen-application-detail',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDividerModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button mat-button (click)="router.navigate(['/my-applications'])">
      <mat-icon>arrow_back</mat-icon> Back to My Applications
    </button>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (caseData()) {
      <div class="detail-header">
        <div>
          <h1>{{ caseData()!.referenceNumber }}</h1>
          <p class="subtitle">{{ caseData()!.serviceNameEn }}</p>
        </div>
        <span class="status-chip large" [class]="caseData()!.status.toLowerCase()">
          {{ formatStatus(caseData()!.status) }}
        </span>
      </div>

      <!-- Status Timeline -->
      <mat-card class="timeline-card">
        <mat-card-header><mat-card-title>Application Progress</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="progress-timeline">
            <div class="step" [class.done]="isStepDone('SUBMITTED')" [class.current]="caseData()!.status === 'SUBMITTED'">
              <div class="step-dot"><mat-icon>send</mat-icon></div>
              <span class="step-label">Submitted</span>
              @if (caseData()!.submittedAt) {
                <span class="step-date">{{ caseData()!.submittedAt | date:'shortDate' }}</span>
              }
            </div>
            <div class="step-connector" [class.done]="isStepDone('UNDER_REVIEW')"></div>
            <div class="step" [class.done]="isStepDone('UNDER_REVIEW')" [class.current]="caseData()!.status === 'UNDER_REVIEW'">
              <div class="step-dot"><mat-icon>rate_review</mat-icon></div>
              <span class="step-label">Under Review</span>
            </div>
            <div class="step-connector" [class.done]="isStepDone('APPROVED') || isStepDone('REJECTED')"></div>
            <div class="step" [class.done]="isStepDone('APPROVED')" [class.rejected]="caseData()!.status === 'REJECTED'" [class.current]="caseData()!.status === 'APPROVED' || caseData()!.status === 'REJECTED'">
              <div class="step-dot">
                <mat-icon>{{ caseData()!.status === 'REJECTED' ? 'cancel' : 'check_circle' }}</mat-icon>
              </div>
              <span class="step-label">{{ caseData()!.status === 'REJECTED' ? 'Rejected' : 'Approved' }}</span>
              @if (caseData()!.decidedAt) {
                <span class="step-date">{{ caseData()!.decidedAt | date:'shortDate' }}</span>
              }
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      @if (caseData()!.decisionReason) {
        <mat-card class="decision-card" [class.approved]="caseData()!.status === 'APPROVED'" [class.rejected]="caseData()!.status === 'REJECTED'">
          <mat-card-content>
            <strong>Decision: </strong>{{ caseData()!.decisionReason }}
          </mat-card-content>
        </mat-card>
      }

      <!-- Notes from Officers (external only) -->
      @if (externalNotes().length > 0) {
        <mat-card>
          <mat-card-header><mat-card-title>Communications</mat-card-title></mat-card-header>
          <mat-card-content>
            @for (note of externalNotes(); track note.id) {
              <div class="note-item">
                <div class="note-meta">
                  <strong>{{ note.authorName }}</strong>
                  <span class="note-date">{{ note.createdAt | date:'medium' }}</span>
                </div>
                <p>{{ note.content }}</p>
              </div>
              @if (!$last) { <mat-divider /> }
            }
          </mat-card-content>
        </mat-card>
      }

      <!-- Timeline History -->
      @if (caseData()!.statusHistory.length > 0) {
        <mat-card>
          <mat-card-header><mat-card-title>Status History</mat-card-title></mat-card-header>
          <mat-card-content>
            @for (h of caseData()!.statusHistory; track h.id) {
              <div class="history-item">
                <span class="status-chip small" [class]="h.toStatus.toLowerCase()">{{ formatStatus(h.toStatus) }}</span>
                <span class="history-date">{{ h.createdAt | date:'medium' }}</span>
                @if (h.reason) { <span class="history-reason">— {{ h.reason }}</span> }
              </div>
            }
          </mat-card-content>
        </mat-card>
      }
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; margin: 16px 0; }
    .detail-header h1 { margin: 0; color: #00695c; }
    .subtitle { color: #666; margin: 4px 0 0; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .status-chip.large { font-size: 1rem; padding: 6px 16px; }
    .status-chip.small { font-size: 0.75rem; }
    .status-chip.submitted { background: #e3f2fd; color: #1565c0; }
    .status-chip.under_review { background: #fff3e0; color: #e65100; }
    .status-chip.approved { background: #e8f5e9; color: #2e7d32; }
    .status-chip.rejected { background: #fce4ec; color: #c62828; }
    .status-chip.returned { background: #f3e5f5; color: #6a1b9a; }
    .timeline-card { margin-bottom: 16px; }
    .progress-timeline { display: flex; align-items: center; padding: 16px 0; }
    .step { display: flex; flex-direction: column; align-items: center; gap: 4px; color: #bdbdbd; min-width: 100px; }
    .step.done { color: #00695c; }
    .step.current { color: #00695c; font-weight: 600; }
    .step.rejected { color: #c62828; }
    .step-dot { width: 48px; height: 48px; border-radius: 50%; background: #e0e0e0; display: flex; align-items: center; justify-content: center; }
    .step.done .step-dot, .step.current .step-dot { background: #00695c; color: white; }
    .step.rejected .step-dot { background: #c62828; color: white; }
    .step-label { font-size: 0.85rem; }
    .step-date { font-size: 0.75rem; color: #999; }
    .step-connector { flex: 1; height: 3px; background: #e0e0e0; min-width: 30px; }
    .step-connector.done { background: #00695c; }
    .decision-card { margin-bottom: 16px; }
    .decision-card.approved { border-inline-start: 4px solid #2e7d32; background: #e8f5e9; }
    .decision-card.rejected { border-inline-start: 4px solid #c62828; background: #fce4ec; }
    mat-card { margin-bottom: 12px; }
    .note-item { padding: 8px 0; }
    .note-meta { display: flex; justify-content: space-between; }
    .note-date { font-size: 0.85rem; color: #999; }
    .history-item { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
    .history-date { font-size: 0.85rem; color: #999; }
    .history-reason { font-size: 0.85rem; color: #666; }
  `],
})
export class ApplicationDetailComponent implements OnInit {
  private readonly api = inject(CaseApiService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);

  caseData = signal<CaseApplication | null>(null);
  externalNotes = signal<CaseNote[]>([]);
  loading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.getCase(id).subscribe({
        next: (c) => { this.caseData.set(c); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
      this.api.getExternalNotes(id).subscribe(notes => this.externalNotes.set(notes));
    }
  }

  isStepDone(step: string): boolean {
    const order: Record<string, number> = { DRAFT: 0, SUBMITTED: 1, UNDER_REVIEW: 2, APPROVED: 3, REJECTED: 3, RETURNED: 2 };
    const c = this.caseData();
    if (!c) return false;
    return (order[c.status] || 0) >= (order[step] || 0);
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }
}
