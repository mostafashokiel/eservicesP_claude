import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MetadataApiService } from '../../services/metadata-api.service';
import { ServiceDefinition, ServiceStatus } from '../../models/metadata.models';
import { CreateServiceDialogComponent } from '../../dialogs/create-service-dialog.component';

@Component({
  selector: 'admin-service-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatTableModule,
    MatMenuModule, MatDialogModule, MatSnackBarModule, MatProgressSpinnerModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <h1>Service Catalog</h1>
        <p class="subtitle">Manage service definitions, fields, documents, and fees</p>
      </div>
      <button mat-raised-button color="primary" (click)="openCreateDialog()">
        <mat-icon>add</mat-icon> New Service
      </button>
    </div>

    <div class="filters-row">
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Search</mat-label>
        <input matInput [(ngModel)]="searchTerm" (ngModelChange)="applyFilter()" placeholder="Search by name or code..." />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field-sm">
        <mat-label>Status</mat-label>
        <mat-select [(ngModel)]="statusFilter" (ngModelChange)="applyFilter()">
          <mat-option value="">All</mat-option>
          <mat-option value="DRAFT">Draft</mat-option>
          <mat-option value="PUBLISHED">Published</mat-option>
          <mat-option value="DEPRECATED">Deprecated</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else {
      <div class="service-grid">
        @for (svc of filteredServices(); track svc.id) {
          <mat-card class="service-card">
            <mat-card-header>
              <mat-icon mat-card-avatar class="svc-icon">{{ getCategoryIcon(svc.category) }}</mat-icon>
              <mat-card-title>{{ svc.nameEn }}</mat-card-title>
              <mat-card-subtitle>{{ svc.serviceCode }} &middot; v{{ svc.versionNumber }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <p class="svc-desc">{{ svc.descriptionEn || 'No description' }}</p>
              <div class="stats-row">
                <span class="stat"><mat-icon>text_fields</mat-icon> {{ svc.fields.length }} fields</span>
                <span class="stat"><mat-icon>description</mat-icon> {{ svc.documents.length }} docs</span>
                <span class="stat"><mat-icon>payments</mat-icon> {{ svc.fees.length }} fees</span>
              </div>
              <div class="chip-row">
                <span class="chip" [class]="svc.status.toLowerCase()">{{ svc.status }}</span>
                @if (svc.category) {
                  <span class="chip category">{{ svc.category }}</span>
                }
              </div>
            </mat-card-content>
            <mat-card-actions align="end">
              <button mat-button color="primary" (click)="editService(svc)">
                <mat-icon>edit</mat-icon> Edit
              </button>
              <button mat-icon-button [matMenuTriggerFor]="menu" matTooltip="More actions">
                <mat-icon>more_vert</mat-icon>
              </button>
              <mat-menu #menu="matMenu">
                <button mat-menu-item (click)="previewService(svc)">
                  <mat-icon>preview</mat-icon> Preview Form
                </button>
                @if (svc.status === 'DRAFT') {
                  <button mat-menu-item (click)="publishService(svc)">
                    <mat-icon>publish</mat-icon> Publish
                  </button>
                }
                @if (svc.status === 'PUBLISHED') {
                  <button mat-menu-item (click)="deprecateService(svc)">
                    <mat-icon>archive</mat-icon> Deprecate
                  </button>
                }
                <button mat-menu-item (click)="cloneService(svc)">
                  <mat-icon>content_copy</mat-icon> Clone
                </button>
                @if (svc.status === 'DRAFT') {
                  <button mat-menu-item class="delete-action" (click)="deleteService(svc)">
                    <mat-icon>delete</mat-icon> Delete
                  </button>
                }
              </mat-menu>
            </mat-card-actions>
          </mat-card>
        } @empty {
          <mat-card class="empty-card">
            <mat-card-content>
              <mat-icon class="empty-icon">inventory_2</mat-icon>
              <p>No services found. Create your first service to get started.</p>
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

    .filters-row { display: flex; gap: 16px; margin-bottom: 16px; }
    .filter-field { flex: 1; max-width: 400px; }
    .filter-field-sm { width: 160px; }

    .loading { display: flex; justify-content: center; padding: 3rem; }

    .service-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
    .service-card { transition: box-shadow 0.2s; }
    .service-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.12); }
    .svc-icon { font-size: 24px; width: 40px; height: 40px; line-height: 40px; text-align: center;
                background: #e8eaf6; border-radius: 50%; color: #3f51b5; }
    .svc-desc { color: #666; font-size: 0.9rem; min-height: 40px; }
    .stats-row { display: flex; gap: 16px; margin: 8px 0; }
    .stat { display: flex; align-items: center; gap: 4px; font-size: 0.85rem; color: #555; }
    .stat mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .chip-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 500; }
    .chip.draft { background: #fff3e0; color: #e65100; }
    .chip.published { background: #e8f5e9; color: #2e7d32; }
    .chip.deprecated { background: #fce4ec; color: #c62828; }
    .chip.archived { background: #eceff1; color: #546e7a; }
    .chip.category { background: #e3f2fd; color: #1565c0; }
    .delete-action { color: #c62828; }
    .empty-card { text-align: center; padding: 3rem; grid-column: 1 / -1; }
    .empty-icon { font-size: 48px; width: 48px; height: 48px; color: #bdbdbd; }
  `],
})
export class ServiceListComponent implements OnInit {
  private readonly api = inject(MetadataApiService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  services = signal<ServiceDefinition[]>([]);
  filteredServices = signal<ServiceDefinition[]>([]);
  loading = signal(true);
  searchTerm = '';
  statusFilter = '';

  ngOnInit() {
    this.loadServices();
  }

  loadServices() {
    this.loading.set(true);
    this.api.listServices().subscribe({
      next: (data) => {
        this.services.set(data);
        this.applyFilter();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Failed to load services', 'Close', { duration: 3000 });
      },
    });
  }

  applyFilter() {
    let result = this.services();
    if (this.statusFilter) {
      result = result.filter(s => s.status === this.statusFilter);
    }
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(s =>
        s.nameEn.toLowerCase().includes(term) ||
        s.serviceCode.toLowerCase().includes(term) ||
        s.nameAr.includes(this.searchTerm)
      );
    }
    this.filteredServices.set(result);
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'BUSINESS': 'business', 'HEALTH': 'local_hospital', 'EDUCATION': 'school',
      'TRANSPORT': 'directions_car', 'HOUSING': 'home', 'GOVERNMENT': 'account_balance',
    };
    return icons[category] || 'miscellaneous_services';
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateServiceDialogComponent, {
      width: '560px', disableClose: true,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.createService(result).subscribe({
          next: (svc) => {
            this.snackBar.open(`Service "${svc.nameEn}" created`, 'Close', { duration: 3000 });
            this.loadServices();
            this.router.navigate(['/builder', svc.id]);
          },
          error: () => this.snackBar.open('Failed to create service', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  editService(svc: ServiceDefinition) {
    this.router.navigate(['/builder', svc.id]);
  }

  previewService(svc: ServiceDefinition) {
    this.router.navigate(['/preview', svc.id]);
  }

  publishService(svc: ServiceDefinition) {
    this.api.publishService(svc.id).subscribe({
      next: () => {
        this.snackBar.open(`"${svc.nameEn}" published`, 'Close', { duration: 3000 });
        this.loadServices();
      },
      error: () => this.snackBar.open('Failed to publish', 'Close', { duration: 3000 }),
    });
  }

  deprecateService(svc: ServiceDefinition) {
    this.api.deprecateService(svc.id).subscribe({
      next: () => {
        this.snackBar.open(`"${svc.nameEn}" deprecated`, 'Close', { duration: 3000 });
        this.loadServices();
      },
      error: () => this.snackBar.open('Failed to deprecate', 'Close', { duration: 3000 }),
    });
  }

  cloneService(svc: ServiceDefinition) {
    this.api.cloneService(svc.id).subscribe({
      next: (cloned) => {
        this.snackBar.open(`Cloned as "${cloned.nameEn}"`, 'Close', { duration: 3000 });
        this.loadServices();
      },
      error: () => this.snackBar.open('Failed to clone', 'Close', { duration: 3000 }),
    });
  }

  deleteService(svc: ServiceDefinition) {
    if (!confirm(`Delete "${svc.nameEn}"? This cannot be undone.`)) return;
    this.api.deleteService(svc.id).subscribe({
      next: () => {
        this.snackBar.open('Service deleted', 'Close', { duration: 3000 });
        this.loadServices();
      },
      error: () => this.snackBar.open('Failed to delete', 'Close', { duration: 3000 }),
    });
  }
}
