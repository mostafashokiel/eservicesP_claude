import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuditApiService } from '../../services/audit-api.service';
import { AuditEntry, AuditVerificationResult } from '../../models/audit.models';

@Component({
  selector: 'officer-audit-detail',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDividerModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button mat-button (click)="router.navigate(['/audit'])">
      <mat-icon>arrow_back</mat-icon> Back to Audit Log
    </button>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (entry()) {
      <div class="detail-header">
        <div>
          <h1>Audit Entry</h1>
          <p class="subtitle">{{ entry()!.domain }} / {{ entry()!.actionType }}</p>
        </div>
        <span class="domain-chip large" [class]="entry()!.domain.toLowerCase()">{{ entry()!.domain }}</span>
      </div>

      <!-- Entry Details -->
      <mat-card>
        <mat-card-header><mat-card-title>Entry Details</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Entry ID</span>
              <span class="info-value mono">{{ entry()!.id }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Event ID</span>
              <span class="info-value mono">{{ entry()!.eventId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Event Type</span>
              <span class="info-value">{{ entry()!.eventType }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Domain</span>
              <span class="info-value">{{ entry()!.domain }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Action Type</span>
              <span class="info-value">{{ entry()!.actionType }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Resource Type</span>
              <span class="info-value">{{ entry()!.resourceType }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Resource ID</span>
              <span class="info-value mono">{{ entry()!.resourceId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Actor ID</span>
              <span class="info-value mono">{{ entry()!.actorId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Actor Role</span>
              <span class="info-value">{{ entry()!.actorRole }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Occurred At</span>
              <span class="info-value">{{ entry()!.occurredAt | date:'medium' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Indexed At</span>
              <span class="info-value">{{ entry()!.indexedAt | date:'medium' }}</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Before/After Snapshots -->
      @if (entry()!.beforeSnapshot || entry()!.afterSnapshot) {
        <div class="snapshots-row">
          @if (entry()!.beforeSnapshot) {
            <mat-card class="snapshot-card">
              <mat-card-header><mat-card-title>Before Snapshot</mat-card-title></mat-card-header>
              <mat-card-content>
                <pre class="json-pre">{{ formatJson(entry()!.beforeSnapshot!) }}</pre>
              </mat-card-content>
            </mat-card>
          }
          @if (entry()!.afterSnapshot) {
            <mat-card class="snapshot-card">
              <mat-card-header><mat-card-title>After Snapshot</mat-card-title></mat-card-header>
              <mat-card-content>
                <pre class="json-pre">{{ formatJson(entry()!.afterSnapshot!) }}</pre>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }

      <!-- Hash Chain Info -->
      <mat-card class="hash-card">
        <mat-card-header><mat-card-title>Hash Chain Information</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="hash-grid">
            <div class="hash-item">
              <span class="info-label">Previous Hash</span>
              <span class="info-value mono">{{ entry()!.previousHash || 'GENESIS (first entry)' }}</span>
            </div>
            <div class="hash-item">
              <span class="info-label">Entry Hash</span>
              <span class="info-value mono">{{ entry()!.entryHash }}</span>
            </div>
          </div>

          <mat-divider></mat-divider>

          <div class="verify-section">
            <button mat-raised-button color="primary" (click)="verifyChain()" [disabled]="verifying()">
              <mat-icon>verified</mat-icon> Verify Chain
            </button>

            @if (verification()) {
              <div class="verification-result" [class.valid]="verification()!.valid" [class.invalid]="!verification()!.valid">
                <mat-icon>{{ verification()!.valid ? 'check_circle' : 'error' }}</mat-icon>
                <div class="verification-details">
                  <strong>{{ verification()!.valid ? 'Chain Valid' : 'Chain Invalid' }}</strong>
                  <p>Total entries: {{ verification()!.totalEntries }} |
                     Verified: {{ verification()!.verifiedEntries }}</p>
                  <p>{{ verification()!.message }}</p>
                  @if (verification()!.brokenAtEntryId) {
                    <p class="broken-at">Chain broken at entry: {{ verification()!.brokenAtEntryId }}</p>
                  }
                </div>
              </div>
            }
          </div>
        </mat-card-content>
      </mat-card>
    } @else {
      <mat-card>
        <mat-card-content>
          <p class="empty-text">Audit entry not found.</p>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; margin: 16px 0; }
    .detail-header h1 { margin: 0; color: #1a237e; }
    .subtitle { color: #666; margin: 4px 0 0; }
    .domain-chip {
      padding: 2px 10px; border-radius: 12px; font-size: 0.75rem;
      font-weight: 600; text-transform: uppercase;
    }
    .domain-chip.large { font-size: 1rem; padding: 6px 16px; }
    .domain-chip.case { background: #e3f2fd; color: #1565c0; }
    .domain-chip.payment { background: #e8f5e9; color: #2e7d32; }
    .domain-chip.iam { background: #f3e5f5; color: #6a1b9a; }
    .domain-chip.notification { background: #fff3e0; color: #e65100; }
    mat-card { margin-bottom: 16px; }
    .info-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px; padding-top: 8px;
    }
    .info-item { display: flex; flex-direction: column; gap: 4px; }
    .info-label { font-size: 0.8rem; color: #999; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-value { font-size: 1rem; color: #333; }
    .info-value.mono { font-family: monospace; font-size: 0.85rem; color: #666; word-break: break-all; }
    .snapshots-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 768px) { .snapshots-row { grid-template-columns: 1fr; } }
    .snapshot-card { overflow: hidden; }
    .json-pre {
      background: #263238; color: #eeffff; padding: 16px; border-radius: 8px;
      overflow-x: auto; font-size: 0.85rem; line-height: 1.5;
      max-height: 400px; overflow-y: auto; margin: 0;
    }
    .hash-card { border-inline-start: 4px solid #1a237e; }
    .hash-grid { display: flex; flex-direction: column; gap: 12px; padding: 8px 0; }
    .hash-item { display: flex; flex-direction: column; gap: 4px; }
    mat-divider { margin: 16px 0; }
    .verify-section { display: flex; align-items: flex-start; gap: 24px; margin-top: 16px; flex-wrap: wrap; }
    .verification-result {
      display: flex; gap: 12px; align-items: flex-start; padding: 12px 16px;
      border-radius: 8px; flex: 1; min-width: 300px;
    }
    .verification-result.valid { background: #e8f5e9; }
    .verification-result.valid mat-icon { color: #2e7d32; font-size: 32px; width: 32px; height: 32px; }
    .verification-result.invalid { background: #fce4ec; }
    .verification-result.invalid mat-icon { color: #c62828; font-size: 32px; width: 32px; height: 32px; }
    .verification-details p { margin: 4px 0; font-size: 0.85rem; color: #666; }
    .broken-at { color: #c62828; font-weight: 600; }
    .verified-at { font-style: italic; }
    .empty-text { text-align: center; color: #999; padding: 2rem; }
  `],
})
export class AuditDetailComponent implements OnInit {
  private readonly api = inject(AuditApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);
  readonly router = inject(Router);

  entry = signal<AuditEntry | null>(null);
  verification = signal<AuditVerificationResult | null>(null);
  loading = signal(true);
  verifying = signal(false);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.getEntry(id).subscribe({
        next: (e) => {
          this.entry.set(e);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.snackBar.open('Failed to load audit entry.', 'Close', { duration: 5000 });
        },
      });
    }
  }

  verifyChain() {
    const e = this.entry();
    if (!e) return;
    this.verifying.set(true);
    this.api.verify(e.resourceId).subscribe({
      next: (result) => {
        this.verification.set(result);
        this.verifying.set(false);
      },
      error: () => {
        this.verifying.set(false);
        this.snackBar.open('Failed to verify chain integrity.', 'Close', { duration: 5000 });
      },
    });
  }

  formatJson(raw: string): string {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  }
}
