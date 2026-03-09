import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'sdui-date-picker',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input matInput [matDatepicker]="picker" [formControl]="control()" [placeholder]="placeholder()" />
      <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
      <mat-datepicker #picker></mat-datepicker>
      @if (control().hasError('required')) {
        <mat-error>{{ requiredMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiDatePickerComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  control = input.required<any>();
  requiredMessage = input<string>('This field is required');
}
