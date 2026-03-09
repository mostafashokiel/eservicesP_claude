import { Component, ChangeDetectionStrategy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FieldDefinition, FieldType } from '../models/metadata.models';

interface DialogData {
  field: FieldDefinition | null;
  existingFields: FieldDefinition[];
}

@Component({
  selector: 'admin-field-editor-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatIconModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit Field' : 'Add Field' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <div class="row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Field Key</mat-label>
            <input matInput formControlName="fieldKey" placeholder="e.g., company_name" [readonly]="isEdit" />
            <mat-hint>Unique identifier (snake_case)</mat-hint>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Field Type</mat-label>
            <mat-select formControlName="fieldType">
              @for (type of fieldTypes; track type) {
                <mat-option [value]="type">{{ type }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        <div class="row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Label (English)</mat-label>
            <input matInput formControlName="labelEn" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Label (Arabic)</mat-label>
            <input matInput formControlName="labelAr" dir="rtl" />
          </mat-form-field>
        </div>

        <div class="row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Placeholder (English)</mat-label>
            <input matInput formControlName="placeholderEn" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Placeholder (Arabic)</mat-label>
            <input matInput formControlName="placeholderAr" dir="rtl" />
          </mat-form-field>
        </div>

        <div class="row">
          <mat-form-field appearance="outline" style="width:120px">
            <mat-label>Display Order</mat-label>
            <input matInput type="number" formControlName="displayOrder" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="width:120px">
            <mat-label>Min Length</mat-label>
            <input matInput type="number" formControlName="minLength" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="width:120px">
            <mat-label>Max Length</mat-label>
            <input matInput type="number" formControlName="maxLength" />
          </mat-form-field>
          <div style="display:flex;align-items:center;padding-bottom:22px;">
            <mat-checkbox formControlName="required">Required</mat-checkbox>
          </div>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Validation Regex</mat-label>
          <input matInput formControlName="validationRegex" placeholder="e.g., ^[A-Za-z ]+$" />
        </mat-form-field>

        @if (showOptions()) {
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Options (JSON array)</mat-label>
            <textarea matInput formControlName="optionsJson" rows="4"
                      placeholder='[{"value":"OPT1","labelEn":"Option 1","labelAr":"خيار 1"}]'></textarea>
            <mat-hint>JSON array of options for DROPDOWN/RADIO fields</mat-hint>
          </mat-form-field>
        }
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="onSubmit()">
        {{ isEdit ? 'Update' : 'Add' }} Field
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 4px; min-width: 560px; }
    .full-width { width: 100%; }
    .row { display: flex; gap: 16px; align-items: flex-start; }
    .half-width { flex: 1; }
  `],
})
export class FieldEditorDialogComponent {
  isEdit: boolean;
  fieldTypes: FieldType[] = [
    'TEXT', 'TEXTAREA', 'NUMBER', 'DATE', 'DROPDOWN',
    'RADIO', 'CHECKBOX', 'FILE_UPLOAD', 'PHONE', 'EMAIL', 'EMIRATES_ID',
  ];

  form = new FormGroup({
    fieldKey: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    fieldType: new FormControl<FieldType>('TEXT', Validators.required),
    labelEn: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    labelAr: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    placeholderEn: new FormControl(''),
    placeholderAr: new FormControl(''),
    displayOrder: new FormControl(0),
    required: new FormControl(false),
    minLength: new FormControl<number | null>(null),
    maxLength: new FormControl<number | null>(null),
    validationRegex: new FormControl(''),
    optionsJson: new FormControl(''),
  });

  constructor(
    private dialogRef: MatDialogRef<FieldEditorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
  ) {
    this.isEdit = !!data.field;
    if (data.field) {
      this.form.patchValue({
        fieldKey: data.field.fieldKey,
        fieldType: data.field.fieldType,
        labelEn: data.field.labelEn,
        labelAr: data.field.labelAr,
        placeholderEn: data.field.placeholderEn || '',
        placeholderAr: data.field.placeholderAr || '',
        displayOrder: data.field.displayOrder,
        required: data.field.required,
        minLength: data.field.minLength,
        maxLength: data.field.maxLength,
        validationRegex: data.field.validationRegex || '',
        optionsJson: data.field.optionsJson || '',
      });
    } else {
      this.form.patchValue({
        displayOrder: data.existingFields.length + 1,
      });
    }
  }

  showOptions(): boolean {
    const type = this.form.get('fieldType')?.value;
    return type === 'DROPDOWN' || type === 'RADIO';
  }

  onCancel() {
    this.dialogRef.close(null);
  }

  onSubmit() {
    if (this.form.valid) {
      const val = { ...this.form.value };
      if (!val.optionsJson) val.optionsJson = null;
      if (!val.validationRegex) val.validationRegex = null;
      if (val.minLength === null || val.minLength === undefined) delete (val as any).minLength;
      if (val.maxLength === null || val.maxLength === undefined) delete (val as any).maxLength;
      this.dialogRef.close(val);
    }
  }
}
