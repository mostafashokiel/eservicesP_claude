import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

interface ServiceDefinition {
  id: string;
  serviceCode: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  versionNumber: number;
  status: string;
  fields: FieldDefinition[];
  documents: DocumentDefinition[];
  fees: FeeDefinition[];
}

interface FieldDefinition {
  id: string;
  fieldKey: string;
  labelEn: string;
  labelAr: string;
  fieldType: string;
  required: boolean;
  displayOrder: number;
  placeholderEn: string;
  minLength: number | null;
  maxLength: number | null;
  optionsJson: string | null;
}

interface DocumentDefinition {
  id: string;
  documentCode: string;
  nameEn: string;
  nameAr: string;
  required: boolean;
  maxSizeBytes: number;
}

interface FeeDefinition {
  id: string;
  feeCode: string;
  nameEn: string;
  nameAr: string;
  amount: number;
  currency: string;
  mandatory: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Component({
  selector: 'citizen-home',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatIconModule,
    MatSnackBarModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="portal-container">
      <header class="portal-header">
        <h1>🏛️ eServices Citizen Portal</h1>
        <p class="subtitle">Metadata-Driven eServices Platform — Phase 1 Demo</p>
      </header>

      <!-- Service Catalog -->
      <section class="service-catalog">
        <h2>Available Services</h2>
        @if (loading()) {
          <div class="loading"><mat-spinner diameter="40" /></div>
        } @else if (services().length === 0) {
          <mat-card class="empty-card">
            <mat-card-content>
              <p>No published services yet. Use the API to create and publish a service definition.</p>
              <code>POST /api/v1/metadata/services</code>
            </mat-card-content>
          </mat-card>
        } @else {
          <div class="service-grid">
            @for (svc of services(); track svc.id) {
              <mat-card class="service-card" [class.selected]="selectedService()?.id === svc.id"
                        (click)="selectService(svc)">
                <mat-card-header>
                  <mat-card-title>{{ svc.nameEn }}</mat-card-title>
                  <mat-card-subtitle>{{ svc.nameAr }}</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <p>{{ svc.descriptionEn }}</p>
                  <div class="chip-row">
                    <span class="chip category">{{ svc.category }}</span>
                    <span class="chip status" [class]="svc.status.toLowerCase()">{{ svc.status }}</span>
                    <span class="chip">v{{ svc.versionNumber }}</span>
                    <span class="chip">{{ svc.fields.length }} fields</span>
                  </div>
                </mat-card-content>
              </mat-card>
            }
          </div>
        }
      </section>

      <!-- Dynamic Form -->
      @if (selectedService(); as svc) {
        <mat-divider />
        <section class="form-section">
          <h2>📝 {{ svc.nameEn }} — Application Form</h2>
          <p class="form-description">{{ svc.descriptionEn }}</p>

          <mat-card class="form-card">
            <mat-card-content>
              <form [formGroup]="dynamicForm()" (ngSubmit)="onSubmit()">
                @for (field of svc.fields; track field.id) {
                  @switch (field.fieldType) {
                    @case ('TEXT') {
                      <mat-form-field appearance="outline" class="full-width">
                        <mat-label>{{ field.labelEn }}</mat-label>
                        <input matInput [formControlName]="field.fieldKey"
                               [placeholder]="field.placeholderEn || ''" />
                        @if (dynamicForm().get(field.fieldKey)?.hasError('required')) {
                          <mat-error>{{ field.labelEn }} is required</mat-error>
                        }
                      </mat-form-field>
                    }
                    @case ('NUMBER') {
                      <mat-form-field appearance="outline" class="full-width">
                        <mat-label>{{ field.labelEn }}</mat-label>
                        <input matInput type="number" [formControlName]="field.fieldKey"
                               [placeholder]="field.placeholderEn || ''" />
                        @if (dynamicForm().get(field.fieldKey)?.hasError('required')) {
                          <mat-error>{{ field.labelEn }} is required</mat-error>
                        }
                      </mat-form-field>
                    }
                    @case ('EMAIL') {
                      <mat-form-field appearance="outline" class="full-width">
                        <mat-label>{{ field.labelEn }}</mat-label>
                        <input matInput type="email" [formControlName]="field.fieldKey"
                               [placeholder]="field.placeholderEn || ''" />
                      </mat-form-field>
                    }
                    @case ('TEXTAREA') {
                      <mat-form-field appearance="outline" class="full-width">
                        <mat-label>{{ field.labelEn }}</mat-label>
                        <textarea matInput [formControlName]="field.fieldKey" rows="3"
                                  [placeholder]="field.placeholderEn || ''"></textarea>
                      </mat-form-field>
                    }
                    @case ('DROPDOWN') {
                      <mat-form-field appearance="outline" class="full-width">
                        <mat-label>{{ field.labelEn }}</mat-label>
                        <mat-select [formControlName]="field.fieldKey">
                          @for (opt of getOptions(field); track opt.value) {
                            <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
                          }
                        </mat-select>
                      </mat-form-field>
                    }
                    @default {
                      <mat-form-field appearance="outline" class="full-width">
                        <mat-label>{{ field.labelEn }}</mat-label>
                        <input matInput [formControlName]="field.fieldKey"
                               [placeholder]="field.placeholderEn || ''" />
                      </mat-form-field>
                    }
                  }
                }

                <!-- Documents -->
                @if (svc.documents.length > 0) {
                  <h3>📎 Required Documents</h3>
                  @for (doc of svc.documents; track doc.id) {
                    <div class="doc-row">
                      <mat-icon>description</mat-icon>
                      <span>{{ doc.nameEn }} <span class="arabic-label">({{ doc.nameAr }})</span></span>
                      @if (doc.required) { <span class="required-badge">Required</span> }
                      <span class="doc-size">Max: {{ (doc.maxSizeBytes / 1048576) | number:'1.0-0' }}MB</span>
                    </div>
                  }
                }

                <!-- Fees -->
                @if (svc.fees.length > 0) {
                  <h3>💰 Fees</h3>
                  <div class="fees-table">
                    @for (fee of svc.fees; track fee.id) {
                      <div class="fee-row">
                        <span>{{ fee.nameEn }}</span>
                        <span class="fee-amount">{{ fee.amount | number:'1.2-2' }} {{ fee.currency }}</span>
                        @if (fee.mandatory) { <span class="required-badge">Mandatory</span> }
                      </div>
                    }
                    <div class="fee-row total">
                      <span><strong>Total</strong></span>
                      <span class="fee-amount"><strong>{{ getTotalFees(svc) | number:'1.2-2' }} AED</strong></span>
                    </div>
                  </div>
                }

                <div class="form-actions">
                  <button mat-raised-button color="primary" type="submit" [disabled]="!dynamicForm().valid">
                    Submit Application
                  </button>
                  <button mat-button type="button" (click)="dynamicForm().reset()">Reset</button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>
        </section>
      }
    </div>
  `,
  styles: [`
    .portal-container { max-width: 960px; margin: 0 auto; padding: 2rem; }
    .portal-header { text-align: center; margin-bottom: 2rem; }
    .portal-header h1 { font-size: 2rem; color: #1a237e; margin-bottom: 0.5rem; }
    .subtitle { color: #666; font-size: 1.1rem; }

    .service-catalog h2, .form-section h2 { color: #283593; margin: 1.5rem 0 1rem; }

    .loading { display: flex; justify-content: center; padding: 2rem; }

    .service-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .service-card { cursor: pointer; transition: box-shadow 0.2s, border 0.2s; border: 2px solid transparent; }
    .service-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .service-card.selected { border-color: #1a237e; }

    .chip-row { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.75rem; }
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 0.8rem; background: #e8eaf6; color: #283593; }
    .chip.published { background: #c8e6c9; color: #2e7d32; }
    .chip.draft { background: #fff3e0; color: #e65100; }
    .chip.category { background: #e3f2fd; color: #1565c0; }

    .form-card { margin-top: 1rem; }
    .full-width { width: 100%; margin-bottom: 0.5rem; }
    .form-description { color: #666; margin-bottom: 1rem; }

    h3 { color: #37474f; margin: 1.5rem 0 0.75rem; }

    .doc-row { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; }
    .arabic-label { color: #888; font-size: 0.9rem; }
    .required-badge { background: #ffcdd2; color: #c62828; padding: 1px 8px; border-radius: 8px; font-size: 0.75rem; }
    .doc-size { color: #888; font-size: 0.85rem; margin-inline-start: auto; }

    .fees-table { border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; }
    .fee-row { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-bottom: 1px solid #f5f5f5; }
    .fee-row.total { background: #f5f5f5; border-bottom: none; }
    .fee-amount { font-family: monospace; font-size: 1rem; }

    .form-actions { display: flex; gap: 1rem; margin-top: 2rem; justify-content: flex-end; }

    mat-divider { margin: 2rem 0; }

    .empty-card { text-align: center; padding: 2rem; }
    .empty-card code { display: block; margin-top: 1rem; background: #f5f5f5; padding: 0.5rem; border-radius: 4px; }
  `],
})
export class HomeComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);

  services = signal<ServiceDefinition[]>([]);
  selectedService = signal<ServiceDefinition | null>(null);
  dynamicForm = signal<FormGroup>(new FormGroup({}));
  loading = signal(true);

  ngOnInit() {
    this.loadServices();
  }

  loadServices() {
    this.loading.set(true);
    // Load all services (DRAFT and PUBLISHED)
    this.http.get<ApiResponse<ServiceDefinition[]>>('/api/v1/metadata/services?status=PUBLISHED')
      .subscribe({
        next: (res) => {
          let all = res.data || [];
          // Also load drafts for demo purposes
          this.http.get<ApiResponse<ServiceDefinition[]>>('/api/v1/metadata/services?status=DRAFT')
            .subscribe({
              next: (draftRes) => {
                all = [...all, ...(draftRes.data || [])];
                this.services.set(all);
                this.loading.set(false);
              },
              error: () => {
                this.services.set(all);
                this.loading.set(false);
              }
            });
        },
        error: () => {
          this.loading.set(false);
          this.snackBar.open('Failed to load services. Is the backend running on port 8081?', 'Close', { duration: 5000 });
        },
      });
  }

  selectService(svc: ServiceDefinition) {
    // Load full details by code
    this.http.get<ApiResponse<ServiceDefinition>>(`/api/v1/metadata/services/code/${svc.serviceCode}`)
      .subscribe({
        next: (res) => {
          const full = res.data;
          this.selectedService.set(full);
          this.buildForm(full);
        },
        error: () => this.snackBar.open('Failed to load service details', 'Close', { duration: 3000 }),
      });
  }

  buildForm(svc: ServiceDefinition) {
    const group: Record<string, FormControl> = {};
    for (const field of svc.fields) {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.minLength) validators.push(Validators.minLength(field.minLength));
      if (field.maxLength) validators.push(Validators.maxLength(field.maxLength));
      group[field.fieldKey] = new FormControl('', validators);
    }
    this.dynamicForm.set(new FormGroup(group));
  }

  getOptions(field: FieldDefinition): { value: string; label: string }[] {
    if (!field.optionsJson) return [];
    try {
      return JSON.parse(field.optionsJson);
    } catch {
      return [];
    }
  }

  getTotalFees(svc: ServiceDefinition): number {
    return svc.fees.filter(f => f.mandatory).reduce((sum, f) => sum + f.amount, 0);
  }

  onSubmit() {
    const values = this.dynamicForm().value;
    this.snackBar.open(
      `Application submitted! Data: ${JSON.stringify(values)}`,
      'Close',
      { duration: 5000 }
    );
  }
}
