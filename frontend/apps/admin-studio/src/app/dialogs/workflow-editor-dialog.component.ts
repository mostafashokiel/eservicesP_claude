import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { WorkflowDefinition } from '../models/metadata.models';

@Component({
  selector: 'admin-workflow-editor-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ data?.workflow ? 'Edit Workflow' : 'New Workflow' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Workflow Code</mat-label>
          <input matInput formControlName="workflowCode" [readonly]="!!data?.workflow" />
        </mat-form-field>
        <div class="row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Name (English)</mat-label>
            <input matInput formControlName="nameEn" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Name (Arabic)</mat-label>
            <input matInput formControlName="nameAr" dir="rtl" />
          </mat-form-field>
        </div>
        <div class="row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Description (English)</mat-label>
            <textarea matInput formControlName="descriptionEn" rows="2"></textarea>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Description (Arabic)</mat-label>
            <textarea matInput formControlName="descriptionAr" rows="2" dir="rtl"></textarea>
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>BPMN XML</mat-label>
          <textarea matInput formControlName="bpmnXml" rows="6" style="font-family:monospace;font-size:0.85rem"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="save()">Save</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 4px; min-width: 500px; }
    .full-width { width: 100%; }
    .row { display: flex; gap: 12px; }
    .half { flex: 1; }
  `],
})
export class WorkflowEditorDialogComponent {
  readonly dialogRef = inject(MatDialogRef<WorkflowEditorDialogComponent>);
  readonly data = inject<{ workflow: WorkflowDefinition | null }>(MAT_DIALOG_DATA);

  form = new FormGroup({
    workflowCode: new FormControl(this.data?.workflow?.workflowCode || '', Validators.required),
    nameEn: new FormControl(this.data?.workflow?.nameEn || '', Validators.required),
    nameAr: new FormControl(this.data?.workflow?.nameAr || '', Validators.required),
    descriptionEn: new FormControl(this.data?.workflow?.descriptionEn || ''),
    descriptionAr: new FormControl(this.data?.workflow?.descriptionAr || ''),
    bpmnXml: new FormControl(this.data?.workflow?.bpmnXml || ''),
  });

  save() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
