import { Component, ChangeDetectionStrategy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { FeeDefinition } from '../models/metadata.models';

@Component({
  selector: 'admin-fee-editor-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit Fee' : 'Add Fee' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Fee Code</mat-label>
          <input matInput formControlName="feeCode" placeholder="e.g., LICENSE_FEE" [readonly]="isEdit" />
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
          <mat-form-field appearance="outline" style="width:200px">
            <mat-label>Amount</mat-label>
            <input matInput type="number" formControlName="amount" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="width:120px">
            <mat-label>Currency</mat-label>
            <mat-select formControlName="currency">
              <mat-option value="AED">AED</mat-option>
              <mat-option value="USD">USD</mat-option>
              <mat-option value="EUR">EUR</mat-option>
            </mat-select>
          </mat-form-field>
          <div style="display:flex;align-items:center;padding-bottom:22px;">
            <mat-checkbox formControlName="mandatory">Mandatory</mat-checkbox>
          </div>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close(null)">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="onSubmit()">
        {{ isEdit ? 'Update' : 'Add' }}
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
export class FeeEditorDialogComponent {
  isEdit: boolean;
  form = new FormGroup({
    feeCode: new FormControl('', Validators.required),
    nameEn: new FormControl('', Validators.required),
    nameAr: new FormControl('', Validators.required),
    amount: new FormControl(0, [Validators.required, Validators.min(0)]),
    currency: new FormControl('AED'),
    mandatory: new FormControl(true),
  });

  constructor(
    public dialogRef: MatDialogRef<FeeEditorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { fee: FeeDefinition | null },
  ) {
    this.isEdit = !!data.fee;
    if (data.fee) {
      this.form.patchValue({
        feeCode: data.fee.feeCode,
        nameEn: data.fee.nameEn,
        nameAr: data.fee.nameAr,
        amount: data.fee.amount,
        currency: data.fee.currency,
        mandatory: data.fee.mandatory,
      });
    }
  }

  onSubmit() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
