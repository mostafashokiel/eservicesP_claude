import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'sdui-emirates-id-input',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input
        matInput
        [formControl]="control()"
        [placeholder]="placeholder()"
        maxlength="18"
        (input)="onInput($event)"
      />
      <mat-hint>Format: 784-YYYY-NNNNNNN-C</mat-hint>
      @if (control().hasError('required')) {
        <mat-error>{{ requiredMessage() }}</mat-error>
      }
      @if (control().hasError('pattern')) {
        <mat-error>{{ patternMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiEmiratesIdInputComponent {
  label = input<string>('Emirates ID');
  placeholder = input<string>('784-YYYY-NNNNNNN-C');
  control = input.required<any>();
  requiredMessage = input<string>('Emirates ID is required');
  patternMessage = input<string>('Invalid Emirates ID format (784-YYYY-NNNNNNN-C)');

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/[^0-9]/g, '');

    if (value.length > 15) {
      value = value.substring(0, 15);
    }

    // Apply mask: 784-YYYY-NNNNNNN-C
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
      if (i === 3 || i === 7 || i === 14) {
        formatted += '-';
      }
      formatted += value[i];
    }

    this.control().setValue(formatted, { emitEvent: false });
    input.value = formatted;
  }
}
