import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'admin-create-service-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>Create New Service</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Service Code</mat-label>
          <input matInput formControlName="serviceCode" placeholder="e.g., TRADE_LICENSE" />
          <mat-hint>Unique identifier (uppercase, underscores)</mat-hint>
        </mat-form-field>

        <div class="row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Name (English)</mat-label>
            <input matInput formControlName="nameEn" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Name (Arabic)</mat-label>
            <input matInput formControlName="nameAr" dir="rtl" />
          </mat-form-field>
        </div>

        <div class="row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Description (English)</mat-label>
            <textarea matInput formControlName="descriptionEn" rows="2"></textarea>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Description (Arabic)</mat-label>
            <textarea matInput formControlName="descriptionAr" rows="2" dir="rtl"></textarea>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Category</mat-label>
          <mat-select formControlName="category">
            <mat-option value="BUSINESS">Business</mat-option>
            <mat-option value="HEALTH">Health</mat-option>
            <mat-option value="EDUCATION">Education</mat-option>
            <mat-option value="TRANSPORT">Transport</mat-option>
            <mat-option value="HOUSING">Housing</mat-option>
            <mat-option value="GOVERNMENT">Government</mat-option>
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="onSubmit()">
        Create Service
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 4px; min-width: 480px; }
    .full-width { width: 100%; }
    .row { display: flex; gap: 16px; }
    .half-width { flex: 1; }
  `],
})
export class CreateServiceDialogComponent {
  form = new FormGroup({
    serviceCode: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    nameEn: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    nameAr: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    descriptionEn: new FormControl(''),
    descriptionAr: new FormControl(''),
    category: new FormControl('GOVERNMENT'),
  });

  constructor(private dialogRef: MatDialogRef<CreateServiceDialogComponent>) {}

  onCancel() {
    this.dialogRef.close(null);
  }

  onSubmit() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
