import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MetadataApiService } from '../../services/metadata-api.service';
import { ServiceDefinition, FieldDefinition } from '../../models/metadata.models';

@Component({
  selector: 'admin-form-preview',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatCheckboxModule, MatRadioModule,
    MatDatepickerModule, MatNativeDateModule, MatDividerModule,
    MatChipsModule, MatProgressSpinnerModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (!service()) {
      <div class="no-service">
        <mat-card>
          <mat-card-content>
            <h2>Form Preview</h2>
            <p>Select a service from the catalog to preview its form.</p>
            <button mat-raised-button color="primary" (click)="router.navigate(['/services'])">
              <mat-icon>arrow_back</mat-icon> Go to Catalog
            </button>
          </mat-card-content>
        </mat-card>
      </div>
    } @else {
      <div class="preview-container">
        <div class="preview-toolbar">
          <button mat-button (click)="router.navigate(['/builder', service()!.id])">
            <mat-icon>arrow_back</mat-icon> Back to Builder
          </button>
          <div class="preview-badge">
            <mat-icon>visibility</mat-icon> PREVIEW MODE
          </div>
          <div class="lang-toggle">
            <button mat-button [class.active]="lang() === 'en'" (click)="lang.set('en')">English</button>
            <button mat-button [class.active]="lang() === 'ar'" (click)="lang.set('ar')">Arabic</button>
          </div>
        </div>

        <mat-card class="preview-card" [dir]="lang() === 'ar' ? 'rtl' : 'ltr'">
          <mat-card-header>
            <mat-card-title>{{ lang() === 'en' ? service()!.nameEn : service()!.nameAr }}</mat-card-title>
            <mat-card-subtitle>{{ lang() === 'en' ? service()!.descriptionEn : service()!.descriptionAr }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            @if (service()!.fields.length === 0) {
              <p class="empty-fields">No fields defined. Add fields in the Service Builder.</p>
            } @else {
              <form [formGroup]="previewForm()">
                @for (field of service()!.fields; track field.id) {
                  <div class="form-field-wrapper">
                    @switch (field.fieldType) {
                      @case ('TEXT') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput [formControlName]="field.fieldKey"
                                 [placeholder]="getPlaceholder(field)" />
                          @if (field.required) { <mat-hint>Required</mat-hint> }
                        </mat-form-field>
                      }
                      @case ('EMAIL') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput type="email" [formControlName]="field.fieldKey"
                                 [placeholder]="getPlaceholder(field)" />
                        </mat-form-field>
                      }
                      @case ('PHONE') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput type="tel" [formControlName]="field.fieldKey"
                                 [placeholder]="getPlaceholder(field)" />
                        </mat-form-field>
                      }
                      @case ('NUMBER') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput type="number" [formControlName]="field.fieldKey"
                                 [placeholder]="getPlaceholder(field)" />
                        </mat-form-field>
                      }
                      @case ('TEXTAREA') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <textarea matInput rows="3" [formControlName]="field.fieldKey"
                                    [placeholder]="getPlaceholder(field)"></textarea>
                        </mat-form-field>
                      }
                      @case ('DATE') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput [matDatepicker]="picker" [formControlName]="field.fieldKey" />
                          <mat-datepicker-toggle matIconSuffix [for]="picker" />
                          <mat-datepicker #picker />
                        </mat-form-field>
                      }
                      @case ('DROPDOWN') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <mat-select [formControlName]="field.fieldKey">
                            @for (opt of getOptions(field); track opt.value) {
                              <mat-option [value]="opt.value">
                                {{ lang() === 'en' ? opt.labelEn : opt.labelAr }}
                              </mat-option>
                            }
                          </mat-select>
                        </mat-form-field>
                      }
                      @case ('RADIO') {
                        <div class="radio-group">
                          <label class="radio-label">{{ getLabel(field) }}</label>
                          <mat-radio-group [formControlName]="field.fieldKey">
                            @for (opt of getOptions(field); track opt.value) {
                              <mat-radio-button [value]="opt.value">
                                {{ lang() === 'en' ? opt.labelEn : opt.labelAr }}
                              </mat-radio-button>
                            }
                          </mat-radio-group>
                        </div>
                      }
                      @case ('CHECKBOX') {
                        <div class="checkbox-field">
                          <mat-checkbox [formControlName]="field.fieldKey">
                            {{ getLabel(field) }}
                          </mat-checkbox>
                        </div>
                      }
                      @case ('FILE_UPLOAD') {
                        <div class="file-upload-field">
                          <label>{{ getLabel(field) }}</label>
                          <div class="upload-box">
                            <mat-icon>cloud_upload</mat-icon>
                            <span>Click to upload or drag file here</span>
                          </div>
                        </div>
                      }
                      @case ('EMIRATES_ID') {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput [formControlName]="field.fieldKey"
                                 placeholder="784-XXXX-XXXXXXX-X" />
                        </mat-form-field>
                      }
                      @default {
                        <mat-form-field appearance="outline" class="full-width">
                          <mat-label>{{ getLabel(field) }}</mat-label>
                          <input matInput [formControlName]="field.fieldKey" />
                        </mat-form-field>
                      }
                    }
                  </div>
                }
              </form>
            }

            <!-- Documents -->
            @if (service()!.documents.length > 0) {
              <mat-divider />
              <h3>{{ lang() === 'en' ? 'Required Documents' : 'المستندات المطلوبة' }}</h3>
              @for (doc of service()!.documents; track doc.id) {
                <div class="doc-row">
                  <mat-icon>description</mat-icon>
                  <span>{{ lang() === 'en' ? doc.nameEn : doc.nameAr }}</span>
                  @if (doc.required) { <span class="required-chip">{{ lang() === 'en' ? 'Required' : 'مطلوب' }}</span> }
                </div>
              }
            }

            <!-- Fees -->
            @if (service()!.fees.length > 0) {
              <mat-divider />
              <h3>{{ lang() === 'en' ? 'Fees' : 'الرسوم' }}</h3>
              <div class="fees-table">
                @for (fee of service()!.fees; track fee.id) {
                  <div class="fee-row">
                    <span>{{ lang() === 'en' ? fee.nameEn : fee.nameAr }}</span>
                    <span class="fee-amount">{{ fee.amount | number:'1.2-2' }} {{ fee.currency }}</span>
                  </div>
                }
                <div class="fee-row total">
                  <strong>{{ lang() === 'en' ? 'Total' : 'المجموع' }}</strong>
                  <strong class="fee-amount">{{ totalFees() | number:'1.2-2' }} AED</strong>
                </div>
              </div>
            }

            <div class="form-actions">
              <button mat-raised-button color="primary" disabled>
                {{ lang() === 'en' ? 'Submit Application' : 'تقديم الطلب' }}
              </button>
              <button mat-button disabled>
                {{ lang() === 'en' ? 'Save as Draft' : 'حفظ كمسودة' }}
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .no-service { text-align: center; padding: 3rem; }
    .preview-container { max-width: 800px; margin: 0 auto; }
    .preview-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .preview-badge { display: flex; align-items: center; gap: 4px; background: #fff3e0; color: #e65100;
                     padding: 4px 12px; border-radius: 16px; font-size: 0.85rem; font-weight: 600; }
    .lang-toggle button { min-width: auto; }
    .lang-toggle .active { background: #e8eaf6; color: #3f51b5; font-weight: 600; }
    .preview-card { margin-bottom: 24px; }
    .full-width { width: 100%; }
    .form-field-wrapper { margin-bottom: 4px; }
    .empty-fields { color: #999; text-align: center; padding: 2rem; }
    .radio-group { margin-bottom: 16px; }
    .radio-label { display: block; font-size: 0.85rem; color: #666; margin-bottom: 8px; }
    mat-radio-button { margin-inline-end: 16px; }
    .checkbox-field { margin-bottom: 16px; }
    .file-upload-field { margin-bottom: 16px; }
    .file-upload-field label { display: block; font-size: 0.85rem; color: #666; margin-bottom: 8px; }
    .upload-box { border: 2px dashed #ccc; border-radius: 8px; padding: 24px; text-align: center;
                  color: #999; display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .upload-box mat-icon { font-size: 32px; width: 32px; height: 32px; }
    h3 { color: #37474f; margin: 16px 0 12px; }
    .doc-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
    .required-chip { background: #ffcdd2; color: #c62828; padding: 1px 8px; border-radius: 8px; font-size: 0.75rem; }
    .fees-table { border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; }
    .fee-row { display: flex; justify-content: space-between; padding: 10px 16px; border-bottom: 1px solid #f5f5f5; }
    .fee-row.total { background: #f5f5f5; border-bottom: none; }
    .fee-amount { font-family: monospace; }
    .form-actions { display: flex; gap: 12px; margin-top: 24px; justify-content: flex-end; }
    mat-divider { margin: 20px 0; }
  `],
})
export class FormPreviewComponent implements OnInit {
  private readonly api = inject(MetadataApiService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  service = signal<ServiceDefinition | null>(null);
  loading = signal(true);
  lang = signal<'en' | 'ar'>('en');
  previewForm = signal<FormGroup>(new FormGroup({}));

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadService(id);
    } else {
      this.loading.set(false);
    }
  }

  loadService(id: string) {
    this.loading.set(true);
    this.api.getService(id).subscribe({
      next: (svc) => {
        this.service.set(svc);
        this.buildForm(svc);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Failed to load service', 'Close', { duration: 3000 });
      },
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
    this.previewForm.set(new FormGroup(group));
  }

  getLabel(field: FieldDefinition): string {
    return this.lang() === 'en' ? field.labelEn : field.labelAr;
  }

  getPlaceholder(field: FieldDefinition): string {
    return this.lang() === 'en' ? (field.placeholderEn || '') : (field.placeholderAr || '');
  }

  getOptions(field: FieldDefinition): { value: string; labelEn: string; labelAr: string }[] {
    if (!field.optionsJson) return [];
    try { return JSON.parse(field.optionsJson); } catch { return []; }
  }

  totalFees(): number {
    const svc = this.service();
    if (!svc) return 0;
    return svc.fees.filter(f => f.mandatory).reduce((sum, f) => sum + f.amount, 0);
  }
}
