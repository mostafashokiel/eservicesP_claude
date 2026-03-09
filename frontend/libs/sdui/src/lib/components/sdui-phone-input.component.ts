import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export interface CountryCode {
  code: string;
  dialCode: string;
  name: string;
}

const DEFAULT_COUNTRY_CODES: CountryCode[] = [
  { code: 'AE', dialCode: '+971', name: 'UAE' },
  { code: 'SA', dialCode: '+966', name: 'Saudi Arabia' },
  { code: 'EG', dialCode: '+20', name: 'Egypt' },
  { code: 'JO', dialCode: '+962', name: 'Jordan' },
  { code: 'BH', dialCode: '+973', name: 'Bahrain' },
  { code: 'KW', dialCode: '+965', name: 'Kuwait' },
  { code: 'OM', dialCode: '+968', name: 'Oman' },
  { code: 'QA', dialCode: '+974', name: 'Qatar' },
  { code: 'US', dialCode: '+1', name: 'United States' },
  { code: 'GB', dialCode: '+44', name: 'United Kingdom' },
  { code: 'IN', dialCode: '+91', name: 'India' },
];

@Component({
  selector: 'sdui-phone-input',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="phone-input-container">
      <mat-form-field appearance="outline" class="country-code-field">
        <mat-label>Code</mat-label>
        <mat-select [formControl]="countryCodeControl()" [value]="defaultCountryCode()">
          @for (country of countryCodes(); track country.code) {
            <mat-option [value]="country.dialCode">
              {{ country.code }} ({{ country.dialCode }})
            </mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="phone-field">
        <mat-label>{{ label() }}</mat-label>
        <input matInput [formControl]="control()" [placeholder]="placeholder()" type="tel" />
        @if (control().hasError('required')) {
          <mat-error>{{ requiredMessage() }}</mat-error>
        }
        @if (control().hasError('pattern')) {
          <mat-error>{{ patternMessage() }}</mat-error>
        }
      </mat-form-field>
    </div>
  `,
  styles: [`
    .phone-input-container {
      display: flex;
      gap: 0.5rem;
      margin-block-end: 1rem;
    }
    .country-code-field {
      width: 140px;
      flex-shrink: 0;
    }
    .phone-field {
      flex: 1;
    }
  `],
})
export class SduiPhoneInputComponent {
  label = input.required<string>();
  placeholder = input<string>('');
  control = input.required<any>();
  countryCodeControl = input.required<any>();
  countryCodes = input<CountryCode[]>(DEFAULT_COUNTRY_CODES);
  defaultCountryCode = input<string>('+971');
  requiredMessage = input<string>('Phone number is required');
  patternMessage = input<string>('Invalid phone number');
}
