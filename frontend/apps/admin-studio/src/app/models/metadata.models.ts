export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: { code: string; message: string; detail?: string };
  timestamp: string;
}

export interface ServiceDefinition {
  id: string;
  serviceCode: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  versionNumber: number;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
  fields: FieldDefinition[];
  documents: DocumentDefinition[];
  fees: FeeDefinition[];
}

export type ServiceStatus = 'DRAFT' | 'PUBLISHED' | 'DEPRECATED' | 'ARCHIVED';

export interface FieldDefinition {
  id: string;
  fieldKey: string;
  labelEn: string;
  labelAr: string;
  fieldType: FieldType;
  required: boolean;
  displayOrder: number;
  placeholderEn: string;
  placeholderAr: string;
  validationRegex: string | null;
  minLength: number | null;
  maxLength: number | null;
  optionsJson: string | null;
  conditionJson: string | null;
}

export type FieldType =
  | 'TEXT' | 'TEXTAREA' | 'NUMBER' | 'DATE' | 'DROPDOWN'
  | 'RADIO' | 'CHECKBOX' | 'FILE_UPLOAD' | 'PHONE' | 'EMAIL' | 'EMIRATES_ID';

export interface DocumentDefinition {
  id: string;
  documentCode: string;
  nameEn: string;
  nameAr: string;
  required: boolean;
  allowedMimeTypes: string;
  maxSizeBytes: number;
  ocrEnabled: boolean;
}

export interface FeeDefinition {
  id: string;
  feeCode: string;
  nameEn: string;
  nameAr: string;
  amount: number;
  currency: string;
  mandatory: boolean;
}

export interface ValidationRule {
  id: string;
  fieldDefinitionId: string;
  ruleType: RuleType;
  ruleValue: string;
  errorMessageEn: string;
  errorMessageAr: string;
  active: boolean;
}

export type RuleType =
  | 'REQUIRED' | 'MIN_LENGTH' | 'MAX_LENGTH' | 'PATTERN'
  | 'MIN_VALUE' | 'MAX_VALUE' | 'EMAIL_FORMAT' | 'PHONE_FORMAT'
  | 'EMIRATES_ID_FORMAT' | 'FUTURE_DATE' | 'PAST_DATE';

export interface ConditionRule {
  id: string;
  fieldDefinitionId: string;
  sourceFieldKey: string;
  operator: ConditionOperator;
  expectedValue: string;
  action: ConditionAction;
}

export type ConditionOperator =
  | 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'IN' | 'NOT_IN'
  | 'IS_EMPTY' | 'IS_NOT_EMPTY' | 'GREATER_THAN' | 'LESS_THAN';

export type ConditionAction = 'SHOW' | 'HIDE' | 'REQUIRE' | 'DISABLE' | 'ENABLE';

// --- MESP-209: Version snapshots ---
export interface ServiceVersionSnapshot {
  id: string;
  serviceDefinitionId: string;
  versionNumber: number;
  snapshotJson: string;
  changeSummary: string;
  createdBy: string;
  createdAt: string;
}

// --- MESP-203: Workflow definitions ---
export interface WorkflowDefinition {
  id: string;
  workflowCode: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  bpmnXml: string;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
}

// --- MESP-203: Notification templates ---
export type NotificationChannel = 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';

export interface NotificationTemplate {
  id: string;
  templateCode: string;
  nameEn: string;
  nameAr: string;
  channel: NotificationChannel;
  subjectEn: string;
  subjectAr: string;
  bodyEn: string;
  bodyAr: string;
  triggerEvent: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- MESP-219: Add-on service links ---
export interface ServiceAddonLink {
  id: string;
  parentServiceId: string;
  addonServiceId: string;
  addonServiceNameEn: string;
  addonServiceNameAr: string;
  addonServiceCode: string;
  linkType: string;
  displayOrder: number;
  mandatory: boolean;
  createdAt: string;
}

// --- MESP-222: Fee change requests ---
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface FeeChangeRequest {
  id: string;
  feeDefinitionId: string;
  serviceDefinitionId: string;
  feeNameEn: string;
  feeCode: string;
  requestedBy: string;
  currentAmount: number;
  proposedAmount: number;
  justification: string;
  status: ApprovalStatus;
  reviewedBy: string | null;
  reviewComment: string | null;
  reviewedAt: string | null;
  createdAt: string;
}
