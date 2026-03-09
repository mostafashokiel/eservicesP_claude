import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CaseApiService } from '../../services/case-api.service';
import { CaseApplication, CaseNote } from '../../models/case.models';

const MOCK_OFFICER_ID = '44444444-4444-4444-4444-444444444444';
const MOCK_OFFICER_NAME = 'Officer Ali';

@Component({
  selector: 'officer-case-detail',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatProgressSpinnerModule, MatTabsModule, MatDividerModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <button mat-button (click)="router.navigate(['/queue'])">
        <mat-icon>arrow_back</mat-icon> Back to Queue
      </button>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (caseData()) {
      <div class="case-header">
        <div>
          <h1>{{ caseData()!.referenceNumber }}</h1>
          <p class="subtitle">{{ caseData()!.serviceNameEn }}</p>
        </div>
        <span class="status-chip large" [class]="caseData()!.status.toLowerCase()">
          {{ formatStatus(caseData()!.status) }}
        </span>
      </div>

      <!-- Action Buttons -->
      @if (caseData()!.status === 'SUBMITTED') {
        <div class="action-bar">
          <button mat-raised-button color="primary" (click)="assignToMe()">
            <mat-icon>assignment_ind</mat-icon> Assign to Me
          </button>
        </div>
      }
      @if (caseData()!.status === 'UNDER_REVIEW') {
        <div class="action-bar">
          <button mat-raised-button color="primary" (click)="transition('APPROVED')">
            <mat-icon>check_circle</mat-icon> Approve
          </button>
          <button mat-raised-button color="warn" (click)="transition('REJECTED')">
            <mat-icon>cancel</mat-icon> Reject
          </button>
          <button mat-raised-button (click)="transition('RETURNED')">
            <mat-icon>undo</mat-icon> Return for Revision
          </button>
        </div>
      }

      <mat-tab-group>
        <!-- Overview Tab -->
        <mat-tab label="Overview">
          <div class="tab-content">
            <mat-card>
              <mat-card-header><mat-card-title>Applicant Information</mat-card-title></mat-card-header>
              <mat-card-content>
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">Name</span>
                    <span class="info-value">{{ caseData()!.applicantName }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Email</span>
                    <span class="info-value">{{ caseData()!.applicantEmail || '—' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Phone</span>
                    <span class="info-value">{{ caseData()!.applicantPhone || '—' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Priority</span>
                    <span class="info-value priority" [class]="caseData()!.priority.toLowerCase()">{{ caseData()!.priority }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Submitted</span>
                    <span class="info-value">{{ caseData()!.submittedAt ? (caseData()!.submittedAt | date:'medium') : '—' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Decision</span>
                    <span class="info-value">{{ caseData()!.decisionReason || '—' }}</span>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>

            @if (caseData()!.formData) {
              <mat-card class="form-data-card">
                <mat-card-header><mat-card-title>Submitted Form Data</mat-card-title></mat-card-header>
                <mat-card-content>
                  <pre class="json-view">{{ formatJson(caseData()!.formData) }}</pre>
                </mat-card-content>
              </mat-card>
            }

            @if (caseData()!.assignments.length > 0) {
              <mat-card>
                <mat-card-header><mat-card-title>Assigned Officers</mat-card-title></mat-card-header>
                <mat-card-content>
                  @for (a of caseData()!.assignments; track a.id) {
                    <div class="assignment-item">
                      <mat-icon>person</mat-icon>
                      <span>{{ a.officerName }}</span>
                      <span class="assign-date">since {{ a.assignedAt | date:'short' }}</span>
                      @if (!a.active) { <span class="inactive">(unassigned)</span> }
                    </div>
                  }
                </mat-card-content>
              </mat-card>
            }
          </div>
        </mat-tab>

        <!-- Timeline Tab -->
        <mat-tab label="Timeline">
          <div class="tab-content">
            @if (caseData()!.statusHistory.length === 0) {
              <p class="empty-text">No status changes yet.</p>
            } @else {
              <div class="timeline">
                @for (h of caseData()!.statusHistory; track h.id) {
                  <div class="timeline-item">
                    <div class="timeline-dot" [class]="h.toStatus.toLowerCase()"></div>
                    <div class="timeline-content">
                      <div class="timeline-header">
                        <span class="status-chip small" [class]="h.toStatus.toLowerCase()">{{ formatStatus(h.toStatus) }}</span>
                        @if (h.fromStatus) {
                          <span class="from-status">from {{ formatStatus(h.fromStatus) }}</span>
                        }
                      </div>
                      <p class="timeline-reason">{{ h.reason }}</p>
                      <span class="timeline-meta">{{ h.changedByName }} &middot; {{ h.createdAt | date:'medium' }}</span>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </mat-tab>

        <!-- Documents Tab -->
        <mat-tab label="Documents ({{ caseData()!.documents.length }})">
          <div class="tab-content">
            @if (caseData()!.documents.length === 0) {
              <p class="empty-text">No documents attached.</p>
            } @else {
              @for (doc of caseData()!.documents; track doc.id) {
                <mat-card class="doc-card">
                  <mat-card-content>
                    <div class="doc-row">
                      <mat-icon>description</mat-icon>
                      <div>
                        <strong>{{ doc.documentName }}</strong>
                        <span class="doc-meta">{{ doc.documentType }} &middot; {{ formatFileSize(doc.fileSize) }}</span>
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>
              }
            }
          </div>
        </mat-tab>

        <!-- Notes Tab -->
        <mat-tab label="Notes ({{ caseData()!.notes.length }})">
          <div class="tab-content">
            <!-- Add Note -->
            <mat-card class="add-note-card">
              <mat-card-content>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Add a note</mat-label>
                  <textarea matInput rows="3" [(ngModel)]="newNoteContent"></textarea>
                </mat-form-field>
                <div class="note-actions">
                  <mat-form-field appearance="outline">
                    <mat-label>Visibility</mat-label>
                    <mat-select [(ngModel)]="newNoteVisibility">
                      <mat-option value="INTERNAL">Internal (officers only)</mat-option>
                      <mat-option value="EXTERNAL">External (visible to applicant)</mat-option>
                    </mat-select>
                  </mat-form-field>
                  <button mat-raised-button color="primary" (click)="addNote()" [disabled]="!newNoteContent">
                    <mat-icon>send</mat-icon> Add Note
                  </button>
                </div>
              </mat-card-content>
            </mat-card>

            @for (note of caseData()!.notes; track note.id) {
              <mat-card class="note-card" [class.external]="note.visibility === 'EXTERNAL'">
                <mat-card-content>
                  <div class="note-header">
                    <span class="note-author">{{ note.authorName }}</span>
                    <span class="note-vis" [class]="note.visibility.toLowerCase()">{{ note.visibility }}</span>
                  </div>
                  <p class="note-content">{{ note.content }}</p>
                  <span class="note-date">{{ note.createdAt | date:'medium' }}</span>
                </mat-card-content>
              </mat-card>
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    }
  `,
  styles: [`
    .page-header { margin-bottom: 8px; }
    .case-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
    .case-header h1 { margin: 0; color: #1a237e; }
    .subtitle { color: #666; margin: 4px 0 0; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .action-bar { display: flex; gap: 8px; margin-bottom: 16px; }
    .tab-content { padding: 16px 0; display: flex; flex-direction: column; gap: 12px; }
    .info-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; padding: 8px 0; }
    .info-item { display: flex; flex-direction: column; }
    .info-label { font-size: 0.8rem; color: #999; margin-bottom: 2px; }
    .info-value { font-size: 1rem; }
    .json-view { background: #263238; color: #eeffff; padding: 16px; border-radius: 8px; font-size: 0.8rem; max-height: 300px; overflow: auto; white-space: pre-wrap; word-break: break-all; }
    .form-data-card { margin-top: 12px; }
    .assignment-item { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
    .assign-date { color: #999; font-size: 0.85rem; }
    .inactive { color: #c62828; font-size: 0.85rem; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .status-chip.large { font-size: 1rem; padding: 6px 16px; }
    .status-chip.small { font-size: 0.75rem; }
    .status-chip.draft { background: #e0e0e0; color: #424242; }
    .status-chip.submitted { background: #e3f2fd; color: #1565c0; }
    .status-chip.under_review { background: #fff3e0; color: #e65100; }
    .status-chip.approved { background: #e8f5e9; color: #2e7d32; }
    .status-chip.rejected { background: #fce4ec; color: #c62828; }
    .status-chip.returned { background: #f3e5f5; color: #6a1b9a; }
    .from-status { color: #999; font-size: 0.8rem; margin-inline-start: 8px; }
    .timeline { display: flex; flex-direction: column; gap: 0; padding-inline-start: 20px; border-inline-start: 2px solid #e0e0e0; }
    .timeline-item { position: relative; padding: 12px 0 12px 24px; }
    .timeline-dot { position: absolute; left: -9px; top: 16px; width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; }
    .timeline-dot.submitted { background: #1565c0; }
    .timeline-dot.under_review { background: #e65100; }
    .timeline-dot.approved { background: #2e7d32; }
    .timeline-dot.rejected { background: #c62828; }
    .timeline-dot.returned { background: #6a1b9a; }
    .timeline-dot.draft { background: #9e9e9e; }
    .timeline-reason { margin: 4px 0; color: #333; }
    .timeline-meta { font-size: 0.8rem; color: #999; }
    .doc-card { margin-bottom: 0; }
    .doc-row { display: flex; align-items: center; gap: 12px; }
    .doc-meta { color: #999; font-size: 0.85rem; margin-inline-start: 8px; }
    .add-note-card { border: 2px dashed #e0e0e0; }
    .full-width { width: 100%; }
    .note-actions { display: flex; gap: 12px; align-items: center; }
    .note-card { border-inline-start: 4px solid #1565c0; }
    .note-card.external { border-inline-start-color: #2e7d32; }
    .note-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .note-author { font-weight: 600; }
    .note-vis { padding: 2px 8px; border-radius: 8px; font-size: 0.75rem; font-weight: 600; }
    .note-vis.internal { background: #e3f2fd; color: #1565c0; }
    .note-vis.external { background: #e8f5e9; color: #2e7d32; }
    .note-content { margin: 4px 0; }
    .note-date { font-size: 0.8rem; color: #999; }
    .empty-text { color: #999; text-align: center; padding: 2rem; }
    .priority.urgent { color: #c62828; font-weight: 700; }
    .priority.high { color: #e65100; font-weight: 600; }
  `],
})
export class CaseDetailComponent implements OnInit {
  private readonly api = inject(CaseApiService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  caseData = signal<CaseApplication | null>(null);
  loading = signal(true);

  newNoteContent = '';
  newNoteVisibility = 'INTERNAL';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadCase(id);
  }

  loadCase(id: string) {
    this.loading.set(true);
    this.api.getCase(id).subscribe({
      next: (c) => { this.caseData.set(c); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Failed to load case', 'Close', { duration: 3000 }); },
    });
  }

  assignToMe() {
    const c = this.caseData()!;
    this.api.assignOfficer(c.id, MOCK_OFFICER_ID, MOCK_OFFICER_NAME).subscribe({
      next: () => {
        this.snackBar.open('Case assigned to you', 'Close', { duration: 3000 });
        this.loadCase(c.id);
      },
      error: () => this.snackBar.open('Failed to assign', 'Close', { duration: 3000 }),
    });
  }

  transition(targetStatus: string) {
    const reason = prompt(`Reason for ${targetStatus.toLowerCase().replace(/_/g, ' ')}:`) || '';
    const c = this.caseData()!;
    this.api.transitionCase(c.id, targetStatus, MOCK_OFFICER_ID, MOCK_OFFICER_NAME, reason).subscribe({
      next: () => {
        this.snackBar.open(`Case ${targetStatus.toLowerCase().replace(/_/g, ' ')}`, 'Close', { duration: 3000 });
        this.loadCase(c.id);
      },
      error: (err) => this.snackBar.open('Transition failed: ' + (err.error?.error?.message || 'Unknown error'), 'Close', { duration: 5000 }),
    });
  }

  addNote() {
    const c = this.caseData()!;
    this.api.addNote(c.id, this.newNoteContent, this.newNoteVisibility, MOCK_OFFICER_ID, MOCK_OFFICER_NAME).subscribe({
      next: () => {
        this.newNoteContent = '';
        this.snackBar.open('Note added', 'Close', { duration: 3000 });
        this.loadCase(c.id);
      },
      error: () => this.snackBar.open('Failed to add note', 'Close', { duration: 3000 }),
    });
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }

  formatJson(json: string): string {
    try { return JSON.stringify(JSON.parse(json), null, 2); }
    catch { return json; }
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }
}
