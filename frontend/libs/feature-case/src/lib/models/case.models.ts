export interface CaseApplication {
  id: string;
  referenceNumber: string;
  serviceDefinitionId: string;
  serviceNameEn: string;
  serviceNameAr: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  status: CaseStatus;
  formData: string;
  submittedAt: string;
  decidedAt: string;
  decisionReason: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: CaseStatusHistory[];
  documents: CaseDocument[];
  notes: CaseNote[];
  assignments: CaseAssignment[];
}

export type CaseStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'RETURNED' | 'CANCELLED';

export interface CaseStatusHistory {
  id: string;
  fromStatus: string;
  toStatus: string;
  changedBy: string;
  changedByName: string;
  reason: string;
  createdAt: string;
}

export interface CaseDocument {
  id: string;
  documentName: string;
  documentType: string;
  fileReference: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
}

export interface CaseNote {
  id: string;
  content: string;
  visibility: 'INTERNAL' | 'EXTERNAL';
  authorId: string;
  authorName: string;
  createdAt: string;
}

export interface CaseAssignment {
  id: string;
  officerId: string;
  officerName: string;
  assignedAt: string;
  unassignedAt: string;
  active: boolean;
}

export interface CaseStatistics {
  draft: number;
  submitted: number;
  underReview: number;
  approved: number;
  rejected: number;
  returned: number;
  cancelled: number;
  total: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
