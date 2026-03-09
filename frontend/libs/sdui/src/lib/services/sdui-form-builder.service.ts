import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ComponentDescriptor, ValidatorDescriptor } from '../models/component-descriptor.model';

@Injectable({ providedIn: 'root' })
export class SduiFormBuilderService {
  private readonly fb = inject(FormBuilder);

  buildForm(descriptors: ComponentDescriptor[]): FormGroup {
    const group: Record<string, AbstractControl> = {};
    for (const descriptor of descriptors) {
      const validators = this.buildValidators(descriptor.validators ?? []);
      group[descriptor.key] = this.fb.control('', validators);
    }
    return this.fb.group(group);
  }

  private buildValidators(validatorDescriptors: ValidatorDescriptor[]) {
    return validatorDescriptors.map((v) => {
      switch (v.type) {
        case 'REQUIRED': return Validators.required;
        case 'MIN_LENGTH': return Validators.minLength(Number(v.value));
        case 'MAX_LENGTH': return Validators.maxLength(Number(v.value));
        case 'PATTERN': return Validators.pattern(String(v.value));
        case 'MIN': return Validators.min(Number(v.value));
        case 'MAX': return Validators.max(Number(v.value));
        default: return Validators.nullValidator;
      }
    });
  }
}
