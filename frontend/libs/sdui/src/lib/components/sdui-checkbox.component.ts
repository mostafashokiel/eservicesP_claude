import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'sdui-checkbox',
  standalone: true,
  imports: [ReactiveFormsModule, MatCheckboxModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-checkbox [formControl]="control()" class="checkbox-field">
      {{ label() }}
    </mat-checkbox>
  `,
  styles: [`
    .checkbox-field {
      display: block;
      margin-block-end: 1rem;
    }
  `],
})
export class SduiCheckboxComponent {
  label = input.required<string>();
  control = input.required<any>();
}
