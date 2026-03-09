import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { PaymentTransaction, InitiatePaymentRequest, ApiResponse, PageResponse } from '../models/payment.models';

@Injectable({ providedIn: 'root' })
export class PaymentApiService {
  private readonly baseUrl = '/api/v1/payments';

  constructor(private http: HttpClient) {}

  initiatePayment(request: InitiatePaymentRequest): Observable<PaymentTransaction> {
    return this.http.post<ApiResponse<PaymentTransaction>>(`${this.baseUrl}/initiate`, request)
      .pipe(map(r => r.data));
  }

  getPayment(id: string): Observable<PaymentTransaction> {
    return this.http.get<ApiResponse<PaymentTransaction>>(`${this.baseUrl}/${id}`)
      .pipe(map(r => r.data));
  }

  listByCase(caseId: string, page = 0, size = 20): Observable<PageResponse<PaymentTransaction>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<PaymentTransaction>>>(`${this.baseUrl}/by-case/${caseId}`, { params })
      .pipe(map(r => r.data));
  }

  simulateCallback(referenceNumber: string, gatewayTransactionId: string): Observable<PaymentTransaction> {
    return this.http.post<ApiResponse<PaymentTransaction>>(`${this.baseUrl}/callback`, {
      referenceNumber,
      gatewayTransactionId,
      status: 'COMPLETED',
      paymentMethod: 'CREDIT_CARD',
      responseCode: '000',
      responseMessage: 'Payment successful'
    }).pipe(map(r => r.data));
  }
}
