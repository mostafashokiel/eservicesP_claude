import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { ComponentDescriptor } from '../models/component-descriptor.model';

@Component({
  selector: 'eservices-sdui-renderer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatRadioModule,
    MatDatepickerModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form()" (ngSubmit)="formSubmit.emit(form().value)">
      @for (descriptor of descriptors(); track descriptor.key) {
        @switch (descriptor.type) {
          @case ('TEXT') {
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ descriptor.label }}</mat-label>
              <input matInput [formControlName]="descriptor.key"
                     [placeholder]="descriptor.placeholder ?? ''" />
            </mat-form-field>
          }
          @case ('TEXTAREA') {
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ descriptor.label }}</mat-label>
              <textarea matInput [formControlName]="descriptor.key"
                        [placeholder]="descriptor.placeholder ?? ''" rows="4"></textarea>
            </mat-form-field>
          }
          @case ('DROPDOWN') {
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ descriptor.label }}</mat-label>
              <mat-select [formControlName]="descriptor.key">
                @for (opt of descriptor.options; track opt.value) {
                  <mat-option [value]="opt.value">{{ opt.labelEn }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          }
        }
      }
    </form>
  `,
  styles: [`.full-width { width: 100%; margin-bottom: 1rem; }`],
})
export class SduiRendererComponent {
  descriptors = input.required<ComponentDescriptor[]>();
  form = input.required<FormGroup>();
  formSubmit = output<Record<string, unknown>>();
}
