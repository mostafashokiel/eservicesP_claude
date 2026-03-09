import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';

export interface RadioOption {
  value: string;
  label: string;
}

@Component({
  selector: 'sdui-radio',
  standalone: true,
  imports: [ReactiveFormsModule, MatRadioModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="radio-group-label">{{ label() }}</label>
    <mat-radio-group [formControl]="control()" class="radio-group">
      @for (opt of options(); track opt.value) {
        <mat-radio-button [value]="opt.value">{{ opt.label }}</mat-radio-button>
      }
    </mat-radio-group>
  `,
  styles: [`
    .radio-group-label {
      display: block;
      margin-block-end: 0.5rem;
      font-size: 0.875rem;
      color: rgba(0, 0, 0, 0.6);
    }
    .radio-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-block-end: 1rem;
    }
  `],
})
export class SduiRadioComponent {
  label = input.required<string>();
  options = input.required<RadioOption[]>();
  control = input.required<any>();
}
