import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MetadataApiService } from '../../services/metadata-api.service';
import { FeeChangeRequest } from '../../models/metadata.models';

@Component({
  selector: 'admin-fee-approvals',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatProgressSpinnerModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <h1>Fee Change Approvals</h1>
        <p class="subtitle">Review and approve/reject pending fee change requests</p>
      </div>
      <button mat-button (click)="router.navigate(['/services'])">
        <mat-icon>arrow_back</mat-icon> Back to Catalog
      </button>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (requests().length === 0) {
      <mat-card class="empty">
        <mat-card-content>
          <mat-icon>check_circle</mat-icon>
          <p>No pending fee change requests.</p>
        </mat-card-content>
      </mat-card>
    } @else {
      <div class="request-list">
        @for (req of requests(); track req.id) {
          <mat-card class="request-card">
            <mat-card-content>
              <div class="req-header">
                <div>
                  <strong>{{ req.feeNameEn }}</strong>
                  <span class="fee-code">({{ req.feeCode }})</span>
                </div>
                <span class="chip" [class]="req.status.toLowerCase()">{{ req.status }}</span>
              </div>
              <div class="amount-change">
                <span class="old-amount">{{ req.currentAmount | number:'1.2-2' }} AED</span>
                <mat-icon>arrow_forward</mat-icon>
                <span class="new-amount">{{ req.proposedAmount | number:'1.2-2' }} AED</span>
                <span class="diff" [class.increase]="req.proposedAmount > req.currentAmount"
                      [class.decrease]="req.proposedAmount < req.currentAmount">
                  {{ req.proposedAmount > req.currentAmount ? '+' : '' }}{{ ((req.proposedAmount - req.currentAmount) / req.currentAmount * 100) | number:'1.1-1' }}%
                </span>
              </div>
              @if (req.justification) {
                <p class="justification">{{ req.justification }}</p>
              }
              <div class="req-meta">
                <span>Requested by {{ req.requestedBy }} &middot; {{ req.createdAt | date:'medium' }}</span>
              </div>
              @if (req.status === 'PENDING') {
                <div class="req-actions">
                  <button mat-raised-button color="primary" (click)="approve(req)">
                    <mat-icon>check</mat-icon> Approve
                  </button>
                  <button mat-raised-button color="warn" (click)="reject(req)">
                    <mat-icon>close</mat-icon> Reject
                  </button>
                </div>
              }
              @if (req.reviewedBy) {
                <div class="review-info">
                  {{ req.status === 'APPROVED' ? 'Approved' : 'Rejected' }} by {{ req.reviewedBy }}
                  {{ req.reviewedAt | date:'medium' }}
                  @if (req.reviewComment) { <br/>Comment: {{ req.reviewComment }} }
                </div>
              }
            </mat-card-content>
          </mat-card>
        }
      </div>
    }
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
    .page-header h1 { margin: 0; color: #1a237e; }
    .subtitle { color: #666; margin: 4px 0 0; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .empty { text-align: center; padding: 3rem; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: #4caf50; }
    .request-list { display: flex; flex-direction: column; gap: 12px; max-width: 700px; }
    .request-card { border-inline-start: 4px solid #ff9800; }
    .req-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .fee-code { color: #888; font-size: 0.9rem; margin-inline-start: 8px; }
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 500; }
    .chip.pending { background: #fff3e0; color: #e65100; }
    .chip.approved { background: #e8f5e9; color: #2e7d32; }
    .chip.rejected { background: #fce4ec; color: #c62828; }
    .amount-change { display: flex; align-items: center; gap: 8px; margin: 8px 0; font-size: 1.1rem; }
    .old-amount { color: #888; text-decoration: line-through; font-family: monospace; }
    .new-amount { font-weight: 600; font-family: monospace; }
    .diff { padding: 2px 8px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; }
    .diff.increase { background: #fce4ec; color: #c62828; }
    .diff.decrease { background: #e8f5e9; color: #2e7d32; }
    .justification { color: #555; font-style: italic; margin: 8px 0; }
    .req-meta { font-size: 0.85rem; color: #999; }
    .req-actions { display: flex; gap: 8px; margin-top: 12px; }
    .review-info { margin-top: 8px; font-size: 0.85rem; color: #666; background: #f5f5f5; padding: 8px; border-radius: 4px; }
  `],
})
export class FeeApprovalsComponent implements OnInit {
  private readonly api = inject(MetadataApiService);
  readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  requests = signal<FeeChangeRequest[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.loadPending();
  }

  loadPending() {
    this.loading.set(true);
    this.api.listPendingFeeChanges().subscribe({
      next: (data) => { this.requests.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Failed to load requests', 'Close', { duration: 3000 }); },
    });
  }

  approve(req: FeeChangeRequest) {
    const comment = prompt('Approval comment (optional):') || '';
    this.api.reviewFeeChange(req.id, { approved: true, reviewComment: comment }).subscribe({
      next: () => { this.snackBar.open('Fee change approved', 'Close', { duration: 3000 }); this.loadPending(); },
      error: () => this.snackBar.open('Failed to approve', 'Close', { duration: 3000 }),
    });
  }

  reject(req: FeeChangeRequest) {
    const comment = prompt('Rejection reason:');
    if (comment === null) return;
    this.api.reviewFeeChange(req.id, { approved: false, reviewComment: comment }).subscribe({
      next: () => { this.snackBar.open('Fee change rejected', 'Close', { duration: 3000 }); this.loadPending(); },
      error: () => this.snackBar.open('Failed to reject', 'Close', { duration: 3000 }),
    });
  }
}
