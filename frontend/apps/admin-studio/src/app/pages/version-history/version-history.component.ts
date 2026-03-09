import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MetadataApiService } from '../../services/metadata-api.service';
import { ServiceVersionSnapshot, ServiceDefinition } from '../../models/metadata.models';

@Component({
  selector: 'admin-version-history',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule,
    MatChipsModule, MatProgressSpinnerModule, MatSnackBarModule, MatExpansionModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <h1>Version History</h1>
        <p class="subtitle">{{ serviceName() }} — View and rollback service versions</p>
      </div>
      <button mat-button (click)="router.navigate(['/builder', serviceId])">
        <mat-icon>arrow_back</mat-icon> Back to Builder
      </button>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (versions().length === 0) {
      <mat-card class="empty">
        <mat-card-content>
          <mat-icon>history</mat-icon>
          <p>No version history yet. Publish the service to create version snapshots.</p>
        </mat-card-content>
      </mat-card>
    } @else {
      <div class="version-list">
        @for (version of versions(); track version.id) {
          <mat-expansion-panel>
            <mat-expansion-panel-header>
              <mat-panel-title>
                <span class="version-badge">v{{ version.versionNumber }}</span>
                {{ version.changeSummary || 'Version snapshot' }}
              </mat-panel-title>
              <mat-panel-description>
                {{ version.createdAt | date:'medium' }} &middot; by {{ version.createdBy }}
              </mat-panel-description>
            </mat-expansion-panel-header>
            <div class="snapshot-content">
              <div class="snapshot-actions">
                <button mat-raised-button color="accent" (click)="rollback(version.versionNumber)">
                  <mat-icon>restore</mat-icon> Rollback to v{{ version.versionNumber }}
                </button>
                <button mat-button (click)="toggleDiff(version)">
                  <mat-icon>compare_arrows</mat-icon> {{ expandedDiff === version.id ? 'Hide' : 'Show' }} Snapshot
                </button>
              </div>
              @if (expandedDiff === version.id) {
                <pre class="json-view">{{ formatJson(version.snapshotJson) }}</pre>
              }
            </div>
          </mat-expansion-panel>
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
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: #bdbdbd; }
    .version-list { display: flex; flex-direction: column; gap: 8px; }
    .version-badge { background: #e8eaf6; color: #3f51b5; padding: 2px 10px; border-radius: 12px;
                     font-weight: 600; font-size: 0.85rem; margin-inline-end: 12px; }
    .snapshot-content { padding: 8px 0; }
    .snapshot-actions { display: flex; gap: 8px; margin-bottom: 12px; }
    .json-view { background: #263238; color: #eeffff; padding: 16px; border-radius: 8px;
                 font-size: 0.8rem; max-height: 400px; overflow: auto; white-space: pre-wrap; word-break: break-all; }
  `],
})
export class VersionHistoryComponent implements OnInit {
  private readonly api = inject(MetadataApiService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  serviceId = '';
  serviceName = signal('');
  versions = signal<ServiceVersionSnapshot[]>([]);
  loading = signal(true);
  expandedDiff: string | null = null;

  ngOnInit() {
    this.serviceId = this.route.snapshot.paramMap.get('id') || '';
    if (this.serviceId) {
      this.api.getService(this.serviceId).subscribe(svc => this.serviceName.set(svc.nameEn));
      this.loadVersions();
    } else {
      this.loading.set(false);
    }
  }

  loadVersions() {
    this.loading.set(true);
    this.api.listVersions(this.serviceId).subscribe({
      next: (data) => { this.versions.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Failed to load versions', 'Close', { duration: 3000 }); },
    });
  }

  rollback(versionNumber: number) {
    if (!confirm(`Rollback to version ${versionNumber}? Current changes will be snapshotted first.`)) return;
    this.api.rollbackVersion(this.serviceId, versionNumber).subscribe({
      next: () => {
        this.snackBar.open(`Rolled back to v${versionNumber}`, 'Close', { duration: 3000 });
        this.loadVersions();
      },
      error: () => this.snackBar.open('Rollback failed', 'Close', { duration: 3000 }),
    });
  }

  toggleDiff(version: ServiceVersionSnapshot) {
    this.expandedDiff = this.expandedDiff === version.id ? null : version.id;
  }

  formatJson(json: string): string {
    try { return JSON.stringify(JSON.parse(json), null, 2); }
    catch { return json; }
  }
}
