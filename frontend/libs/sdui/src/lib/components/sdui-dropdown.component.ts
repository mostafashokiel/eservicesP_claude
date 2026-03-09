import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

export interface DropdownOption {
  value: string;
  label: string;
}

@Component({
  selector: 'sdui-dropdown',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <mat-select [formControl]="control()">
        @for (opt of options(); track opt.value) {
          <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
        }
      </mat-select>
    </mat-form-field>
  `,
  styles: [`.full-width { width: 100%; margin-block-end: 1rem; }`],
})
export class SduiDropdownComponent {
  label = input.required<string>();
  options = input.required<DropdownOption[]>();
  control = input.required<any>();
}
