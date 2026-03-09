import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ConditionDescriptor } from '../models/component-descriptor.model';

@Injectable({ providedIn: 'root' })
export class SduiConditionService {
  evaluate(condition: ConditionDescriptor | undefined, form: FormGroup): boolean {
    if (!condition) return true;
    const fieldValue = form.get(condition.field)?.value;

    switch (condition.operator) {
      case 'EQUALS': return fieldValue === condition.value;
      case 'NOT_EQUALS': return fieldValue !== condition.value;
      case 'IN': return Array.isArray(condition.value) && condition.value.includes(fieldValue);
      case 'NOT_IN': return Array.isArray(condition.value) && !condition.value.includes(fieldValue);
      case 'IS_EMPTY': return !fieldValue || fieldValue === '';
      case 'IS_NOT_EMPTY': return !!fieldValue && fieldValue !== '';
      default: return true;
    }
  }
}
