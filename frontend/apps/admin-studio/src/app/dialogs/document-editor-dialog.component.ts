import { Component, ChangeDetectionStrategy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { DocumentDefinition } from '../models/metadata.models';

@Component({
  selector: 'admin-document-editor-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatButtonModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit Document' : 'Add Document' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Document Code</mat-label>
          <input matInput formControlName="documentCode" placeholder="e.g., PASSPORT" [readonly]="isEdit" />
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
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Allowed MIME Types</mat-label>
          <input matInput formControlName="allowedMimeTypes" />
          <mat-hint>Comma-separated, e.g., application/pdf,image/jpeg</mat-hint>
        </mat-form-field>
        <div class="row">
          <mat-form-field appearance="outline" style="width:200px">
            <mat-label>Max Size (MB)</mat-label>
            <input matInput type="number" formControlName="maxSizeMb" />
          </mat-form-field>
          <div style="display:flex;align-items:center;gap:16px;padding-bottom:22px;">
            <mat-checkbox formControlName="required">Required</mat-checkbox>
            <mat-checkbox formControlName="ocrEnabled">OCR Enabled</mat-checkbox>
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
export class DocumentEditorDialogComponent {
  isEdit: boolean;
  form = new FormGroup({
    documentCode: new FormControl('', Validators.required),
    nameEn: new FormControl('', Validators.required),
    nameAr: new FormControl('', Validators.required),
    allowedMimeTypes: new FormControl('application/pdf,image/jpeg,image/png'),
    maxSizeMb: new FormControl(5),
    required: new FormControl(true),
    ocrEnabled: new FormControl(false),
  });

  constructor(
    public dialogRef: MatDialogRef<DocumentEditorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { document: DocumentDefinition | null },
  ) {
    this.isEdit = !!data.document;
    if (data.document) {
      this.form.patchValue({
        documentCode: data.document.documentCode,
        nameEn: data.document.nameEn,
        nameAr: data.document.nameAr,
        allowedMimeTypes: data.document.allowedMimeTypes,
        maxSizeMb: Math.round(data.document.maxSizeBytes / 1048576),
        required: data.document.required,
        ocrEnabled: data.document.ocrEnabled,
      });
    }
  }

  onSubmit() {
    if (this.form.valid) {
      const val = this.form.value;
      this.dialogRef.close({
        documentCode: val.documentCode,
        nameEn: val.nameEn,
        nameAr: val.nameAr,
        allowedMimeTypes: val.allowedMimeTypes,
        maxSizeBytes: (val.maxSizeMb || 5) * 1048576,
        required: val.required,
        ocrEnabled: val.ocrEnabled,
      });
    }
  }
}
