import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'sdui-email-input',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input matInput type="email" [formControl]="control()" [placeholder]="placeholder()" />
      @if (control().hasError('required')) {
        <mat-error>{{ requiredMessage() }}</mat-error>
      }
      @if (control().hasError('email')) {
        <mat-error>{{ emailMessage() }}</mat-error>
      }
      @if (control().hasError('pattern')) {
        <mat-error>{{ emailMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiEmailInputComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  control = input.required<any>();
  requiredMessage = input<string>('Email is required');
  emailMessage = input<string>('Please enter a valid email address');
}
