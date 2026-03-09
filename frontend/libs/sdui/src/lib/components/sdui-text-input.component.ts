import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'sdui-text-input',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input matInput [formControl]="control()" [placeholder]="placeholder()" />
      @if (control().hasError('required')) {
        <mat-error>{{ requiredMessage() }}</mat-error>
      }
      @if (control().hasError('minlength')) {
        <mat-error>{{ minLengthMessage() }}</mat-error>
      }
      @if (control().hasError('maxlength')) {
        <mat-error>{{ maxLengthMessage() }}</mat-error>
      }
      @if (control().hasError('pattern')) {
        <mat-error>{{ patternMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiTextInputComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  control = input.required<any>();
  requiredMessage = input<string>('This field is required');
  minLengthMessage = input<string>('Value is too short');
  maxLengthMessage = input<string>('Value is too long');
  patternMessage = input<string>('Invalid format');
}
