import { Component, ChangeDetectionStrategy, Inject, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MetadataApiService } from '../services/metadata-api.service';
import {
  FieldDefinition, ValidationRule, ConditionRule,
  RuleType, ConditionOperator, ConditionAction
} from '../models/metadata.models';

interface DialogData {
  serviceId: string;
  field: FieldDefinition;
  allFields: FieldDefinition[];
}

@Component({
  selector: 'admin-rules-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatIconModule, MatTabsModule,
    MatDividerModule, MatSnackBarModule, MatCardModule, MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>Rules for "{{ data.field.labelEn }}"</h2>
    <mat-dialog-content class="rules-content">
      <mat-tab-group>
        <!-- Validation Rules Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>check_circle</mat-icon>&nbsp;Validation Rules ({{ validationRules().length }})
          </ng-template>
          <div class="tab-inner">
            <form [formGroup]="vrForm" class="rule-form" (ngSubmit)="addValidationRule()">
              <div class="row">
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Rule Type</mat-label>
                  <mat-select formControlName="ruleType">
                    @for (rt of ruleTypes; track rt) {
                      <mat-option [value]="rt">{{ rt }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Value</mat-label>
                  <input matInput formControlName="ruleValue" placeholder="e.g., 3 or ^[A-Z]+$" />
                </mat-form-field>
              </div>
              <div class="row">
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Error Message (EN)</mat-label>
                  <input matInput formControlName="errorMessageEn" />
                </mat-form-field>
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Error Message (AR)</mat-label>
                  <input matInput formControlName="errorMessageAr" dir="rtl" />
                </mat-form-field>
              </div>
              <button mat-raised-button color="primary" type="submit" [disabled]="vrForm.invalid">
                <mat-icon>add</mat-icon> Add Rule
              </button>
            </form>

            <mat-divider />

            @if (validationRules().length === 0) {
              <p class="empty-msg">No validation rules defined.</p>
            } @else {
              @for (rule of validationRules(); track rule.id) {
                <mat-card class="rule-card">
                  <div class="rule-row">
                    <div class="rule-info">
                      <span class="chip rule-type">{{ rule.ruleType }}</span>
                      @if (rule.ruleValue) { <span class="chip">= {{ rule.ruleValue }}</span> }
                      <span class="rule-msg">{{ rule.errorMessageEn }}</span>
                    </div>
                    <button mat-icon-button color="warn" matTooltip="Delete rule"
                            (click)="deleteValidationRule(rule)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </mat-card>
              }
            }
          </div>
        </mat-tab>

        <!-- Condition Rules Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>rule</mat-icon>&nbsp;Condition Rules ({{ conditionRules().length }})
          </ng-template>
          <div class="tab-inner">
            <p class="help-text">
              Condition rules control this field's visibility/state based on another field's value.
            </p>
            <form [formGroup]="crForm" class="rule-form" (ngSubmit)="addConditionRule()">
              <div class="row">
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>When field</mat-label>
                  <mat-select formControlName="sourceFieldKey">
                    @for (f of otherFields; track f.fieldKey) {
                      <mat-option [value]="f.fieldKey">{{ f.labelEn }} ({{ f.fieldKey }})</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Operator</mat-label>
                  <mat-select formControlName="operator">
                    @for (op of operators; track op) {
                      <mat-option [value]="op">{{ op }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>
              <div class="row">
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Expected Value</mat-label>
                  <input matInput formControlName="expectedValue" />
                </mat-form-field>
                <mat-form-field appearance="outline" class="flex1">
                  <mat-label>Then action</mat-label>
                  <mat-select formControlName="action">
                    @for (a of actions; track a) {
                      <mat-option [value]="a">{{ a }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>
              <button mat-raised-button color="primary" type="submit" [disabled]="crForm.invalid">
                <mat-icon>add</mat-icon> Add Condition
              </button>
            </form>

            <mat-divider />

            @if (conditionRules().length === 0) {
              <p class="empty-msg">No condition rules defined.</p>
            } @else {
              @for (rule of conditionRules(); track rule.id) {
                <mat-card class="rule-card">
                  <div class="rule-row">
                    <div class="rule-info">
                      <span>When <strong>{{ rule.sourceFieldKey }}</strong></span>
                      <span class="chip">{{ rule.operator }}</span>
                      @if (rule.expectedValue) { <span>"{{ rule.expectedValue }}"</span> }
                      <span>then <strong class="chip action">{{ rule.action }}</strong> this field</span>
                    </div>
                    <button mat-icon-button color="warn" matTooltip="Delete condition"
                            (click)="deleteConditionRule(rule)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </mat-card>
              }
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .rules-content { min-width: 640px; min-height: 400px; }
    .tab-inner { padding: 16px 0; }
    .rule-form { margin-bottom: 16px; }
    .row { display: flex; gap: 12px; }
    .flex1 { flex: 1; }
    .chip { padding: 2px 8px; border-radius: 10px; font-size: 0.8rem; font-weight: 500; display: inline-block; }
    .chip.rule-type { background: #ede7f6; color: #4527a0; }
    .chip.action { background: #fff3e0; color: #e65100; }
    .rule-card { padding: 8px 16px; margin-bottom: 8px; }
    .rule-row { display: flex; align-items: center; justify-content: space-between; }
    .rule-info { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .rule-msg { color: #666; font-size: 0.9rem; }
    .empty-msg { color: #999; text-align: center; padding: 1rem; }
    .help-text { color: #666; font-size: 0.9rem; margin-bottom: 12px; }
    mat-divider { margin: 16px 0; }
  `],
})
export class RulesDialogComponent implements OnInit {
  private readonly api = inject(MetadataApiService);
  private readonly snackBar = inject(MatSnackBar);

  validationRules = signal<ValidationRule[]>([]);
  conditionRules = signal<ConditionRule[]>([]);

  ruleTypes: RuleType[] = [
    'REQUIRED', 'MIN_LENGTH', 'MAX_LENGTH', 'PATTERN',
    'MIN_VALUE', 'MAX_VALUE', 'EMAIL_FORMAT', 'PHONE_FORMAT',
    'EMIRATES_ID_FORMAT', 'FUTURE_DATE', 'PAST_DATE',
  ];
  operators: ConditionOperator[] = [
    'EQUALS', 'NOT_EQUALS', 'CONTAINS', 'IN', 'NOT_IN',
    'IS_EMPTY', 'IS_NOT_EMPTY', 'GREATER_THAN', 'LESS_THAN',
  ];
  actions: ConditionAction[] = ['SHOW', 'HIDE', 'REQUIRE', 'DISABLE', 'ENABLE'];

  otherFields: FieldDefinition[];

  vrForm = new FormGroup({
    ruleType: new FormControl<RuleType>('REQUIRED', Validators.required),
    ruleValue: new FormControl(''),
    errorMessageEn: new FormControl('', Validators.required),
    errorMessageAr: new FormControl('', Validators.required),
  });

  crForm = new FormGroup({
    sourceFieldKey: new FormControl('', Validators.required),
    operator: new FormControl<ConditionOperator>('EQUALS', Validators.required),
    expectedValue: new FormControl(''),
    action: new FormControl<ConditionAction>('SHOW', Validators.required),
  });

  constructor(
    public dialogRef: MatDialogRef<RulesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
  ) {
    this.otherFields = data.allFields.filter(f => f.id !== data.field.id);
  }

  ngOnInit() {
    this.loadRules();
  }

  loadRules() {
    this.api.listValidationRules(this.data.serviceId, this.data.field.id).subscribe({
      next: (rules) => this.validationRules.set(rules),
    });
    this.api.listConditionRules(this.data.serviceId, this.data.field.id).subscribe({
      next: (rules) => this.conditionRules.set(rules),
    });
  }

  addValidationRule() {
    if (this.vrForm.invalid) return;
    this.api.addValidationRule(this.data.serviceId, this.data.field.id, this.vrForm.value as any).subscribe({
      next: () => {
        this.snackBar.open('Validation rule added', 'Close', { duration: 2000 });
        this.vrForm.reset({ ruleType: 'REQUIRED' });
        this.loadRules();
      },
      error: () => this.snackBar.open('Failed to add rule', 'Close', { duration: 3000 }),
    });
  }

  deleteValidationRule(rule: ValidationRule) {
    this.api.deleteValidationRule(this.data.serviceId, this.data.field.id, rule.id).subscribe({
      next: () => {
        this.snackBar.open('Rule deleted', 'Close', { duration: 2000 });
        this.loadRules();
      },
    });
  }

  addConditionRule() {
    if (this.crForm.invalid) return;
    this.api.addConditionRule(this.data.serviceId, this.data.field.id, this.crForm.value as any).subscribe({
      next: () => {
        this.snackBar.open('Condition rule added', 'Close', { duration: 2000 });
        this.crForm.reset({ operator: 'EQUALS', action: 'SHOW' });
        this.loadRules();
      },
      error: () => this.snackBar.open('Failed to add condition', 'Close', { duration: 3000 }),
    });
  }

  deleteConditionRule(rule: ConditionRule) {
    this.api.deleteConditionRule(this.data.serviceId, this.data.field.id, rule.id).subscribe({
      next: () => {
        this.snackBar.open('Condition deleted', 'Close', { duration: 2000 });
        this.loadRules();
      },
    });
  }
}
