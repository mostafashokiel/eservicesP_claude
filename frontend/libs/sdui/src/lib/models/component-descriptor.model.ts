export interface ComponentDescriptor {
  type: ComponentType;
  key: string;
  label: string;
  placeholder?: string;
  required: boolean;
  validators?: ValidatorDescriptor[];
  options?: OptionDescriptor[];
  condition?: ConditionDescriptor;
  children?: ComponentDescriptor[];
}

export type ComponentType =
  | 'TEXT'
  | 'TEXTAREA'
  | 'NUMBER'
  | 'DATE'
  | 'DROPDOWN'
  | 'RADIO'
  | 'CHECKBOX'
  | 'FILE_UPLOAD'
  | 'PHONE'
  | 'EMAIL'
  | 'EMIRATES_ID'
  | 'SECTION'
  | 'PANEL';

export interface ValidatorDescriptor {
  type: 'REQUIRED' | 'MIN_LENGTH' | 'MAX_LENGTH' | 'PATTERN' | 'MIN' | 'MAX';
  value?: string | number;
  message: string;
}

export interface OptionDescriptor {
  value: string;
  labelEn: string;
  labelAr: string;
}

export interface ConditionDescriptor {
  field: string;
  operator: 'EQUALS' | 'NOT_EQUALS' | 'IN' | 'NOT_IN' | 'IS_EMPTY' | 'IS_NOT_EMPTY';
  value: unknown;
}
