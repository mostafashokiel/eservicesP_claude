import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'sdui-textarea',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <textarea
        matInput
        [formControl]="control()"
        [placeholder]="placeholder()"
        [rows]="rows()"
      ></textarea>
      @if (control().hasError('required')) {
        <mat-error>{{ requiredMessage() }}</mat-error>
      }
      @if (control().hasError('minlength')) {
        <mat-error>{{ minLengthMessage() }}</mat-error>
      }
      @if (control().hasError('maxlength')) {
        <mat-error>{{ maxLengthMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiTextareaComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  control = input.required<any>();
  rows = input<number>(4);
  requiredMessage = input<string>('This field is required');
  minLengthMessage = input<string>('Value is too short');
  maxLengthMessage = input<string>('Value is too long');
}
