import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'sdui-number-input',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input matInput type="number" [formControl]="control()" [placeholder]="placeholder()" />
      @if (control().hasError('required')) {
        <mat-error>{{ requiredMessage() }}</mat-error>
      }
      @if (control().hasError('min')) {
        <mat-error>{{ minMessage() }}</mat-error>
      }
      @if (control().hasError('max')) {
        <mat-error>{{ maxMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiNumberInputComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  control = input.required<any>();
  requiredMessage = input<string>('This field is required');
  minMessage = input<string>('Value is too small');
  maxMessage = input<string>('Value is too large');
}
