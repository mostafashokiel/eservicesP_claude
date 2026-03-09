import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ComponentDescriptor } from '../models/component-descriptor.model';

export interface FormDescriptorResponse {
  serviceCode: string;
  serviceName: string;
  locale: string;
  version: number;
  components: ComponentDescriptor[];
  documents: DocumentRequirement[];
  fees: FeeItem[];
}

export interface DocumentRequirement {
  documentCode: string;
  name: string;
  required: boolean;
  allowedMimeTypes: string;
  maxSizeBytes: number;
  ocrEnabled: boolean;
}

export interface FeeItem {
  feeCode: string;
  name: string;
  amount: number;
  currency: string;
  mandatory: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class SduiApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/sdui';

  getFormDescriptor(serviceCode: string): Observable<FormDescriptorResponse> {
    return this.http
      .get<ApiResponse<FormDescriptorResponse>>(`${this.baseUrl}/form/${serviceCode}`)
      .pipe(map((res) => res.data));
  }
}
