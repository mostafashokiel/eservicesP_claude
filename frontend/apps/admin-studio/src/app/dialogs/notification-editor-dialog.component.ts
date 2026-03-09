import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { NotificationTemplate } from '../models/metadata.models';

@Component({
  selector: 'admin-notification-editor-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCheckboxModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ data?.template ? 'Edit Notification' : 'New Notification Template' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <div class="row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Template Code</mat-label>
            <input matInput formControlName="templateCode" [readonly]="!!data?.template" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Channel</mat-label>
            <mat-select formControlName="channel">
              <mat-option value="EMAIL">Email</mat-option>
              <mat-option value="SMS">SMS</mat-option>
              <mat-option value="PUSH">Push</mat-option>
              <mat-option value="IN_APP">In-App</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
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
            <mat-label>Subject (English)</mat-label>
            <input matInput formControlName="subjectEn" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Subject (Arabic)</mat-label>
            <input matInput formControlName="subjectAr" dir="rtl" />
          </mat-form-field>
        </div>
        <div class="row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Body (English)</mat-label>
            <textarea matInput formControlName="bodyEn" rows="4"></textarea>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Body (Arabic)</mat-label>
            <textarea matInput formControlName="bodyAr" rows="4" dir="rtl"></textarea>
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Trigger Event</mat-label>
          <input matInput formControlName="triggerEvent" placeholder="e.g. case.submitted, case.approved" />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="save()">Save</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 4px; min-width: 550px; }
    .full-width { width: 100%; }
    .row { display: flex; gap: 12px; }
    .half { flex: 1; }
  `],
})
export class NotificationEditorDialogComponent {
  readonly dialogRef = inject(MatDialogRef<NotificationEditorDialogComponent>);
  readonly data = inject<{ template: NotificationTemplate | null }>(MAT_DIALOG_DATA);

  form = new FormGroup({
    templateCode: new FormControl(this.data?.template?.templateCode || '', Validators.required),
    nameEn: new FormControl(this.data?.template?.nameEn || '', Validators.required),
    nameAr: new FormControl(this.data?.template?.nameAr || '', Validators.required),
    channel: new FormControl(this.data?.template?.channel || 'EMAIL', Validators.required),
    subjectEn: new FormControl(this.data?.template?.subjectEn || ''),
    subjectAr: new FormControl(this.data?.template?.subjectAr || ''),
    bodyEn: new FormControl(this.data?.template?.bodyEn || '', Validators.required),
    bodyAr: new FormControl(this.data?.template?.bodyAr || '', Validators.required),
    triggerEvent: new FormControl(this.data?.template?.triggerEvent || ''),
  });

  save() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
