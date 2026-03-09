export interface PaymentTransaction {
  id: string;
  caseId: string;
  referenceNumber: string;
  amountFils: number;
  amountMajor: number;
  currency: string;
  status: string;
  paymentMethod: string | null;
  gatewayProvider: string;
  gatewayTransactionId: string | null;
  gatewayRedirectUrl: string | null;
  payerName: string | null;
  payerEmail: string | null;
  description: string | null;
  initiatedAt: string;
  completedAt: string | null;
  failedAt: string | null;
  reconciled: boolean;
  createdAt: string;
}

export interface InitiatePaymentRequest {
  caseId: string;
  amountFils: number;
  currency?: string;
  payerName?: string;
  payerEmail?: string;
  payerPhone?: string;
  description?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
