import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AuditEntry, AuditSearchParams, AuditStats, AuditVerificationResult, AuditExportParams } from '../models/audit.models';
import { PageResponse } from '../models/iam.models';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class AuditApiService {
  private readonly baseUrl = '/api/v1/audit';

  constructor(private http: HttpClient) {}

  search(params: AuditSearchParams): Observable<PageResponse<AuditEntry>> {
    let httpParams = new HttpParams();
    if (params.domain) httpParams = httpParams.set('domain', params.domain);
    if (params.actionType) httpParams = httpParams.set('actionType', params.actionType);
    if (params.resourceId) httpParams = httpParams.set('resourceId', params.resourceId);
    if (params.actorId) httpParams = httpParams.set('actorId', params.actorId);
    if (params.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params.endDate) httpParams = httpParams.set('endDate', params.endDate);
    httpParams = httpParams.set('page', params.page ?? 0).set('size', params.size ?? 20);

    return this.http.get<ApiResponse<PageResponse<AuditEntry>>>(`${this.baseUrl}/search`, { params: httpParams })
      .pipe(map(r => r.data));
  }

  getEntry(id: string): Observable<AuditEntry> {
    return this.http.get<ApiResponse<AuditEntry>>(`${this.baseUrl}/entries/${id}`)
      .pipe(map(r => r.data));
  }

  verify(resourceId: string): Observable<AuditVerificationResult> {
    return this.http.get<ApiResponse<AuditVerificationResult>>(`${this.baseUrl}/verify/${resourceId}`)
      .pipe(map(r => r.data));
  }

  getStats(): Observable<AuditStats> {
    return this.http.get<ApiResponse<AuditStats>>(`${this.baseUrl}/stats`)
      .pipe(map(r => r.data));
  }

  export(params: AuditExportParams): Observable<AuditEntry[]> {
    let httpParams = new HttpParams();
    if (params.domain) httpParams = httpParams.set('domain', params.domain);
    if (params.actionType) httpParams = httpParams.set('actionType', params.actionType);
    if (params.resourceId) httpParams = httpParams.set('resourceId', params.resourceId);
    if (params.actorId) httpParams = httpParams.set('actorId', params.actorId);
    if (params.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params.endDate) httpParams = httpParams.set('endDate', params.endDate);

    return this.http.get<ApiResponse<AuditEntry[]>>(`${this.baseUrl}/export`, { params: httpParams })
      .pipe(map(r => r.data));
  }
}
