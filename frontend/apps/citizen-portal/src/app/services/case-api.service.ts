import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { CaseApplication, CaseNote, PageResponse, CaseStatus } from '../models/case.models';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class CaseApiService {
  private readonly baseUrl = 'http://localhost:8083/api/v1/cases';

  constructor(private http: HttpClient) {}

  listMyApplications(applicantId: string, status?: CaseStatus, page = 0, size = 20): Observable<PageResponse<CaseApplication>> {
    let params = new HttpParams().set('applicantId', applicantId).set('page', page).set('size', size);
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<PageResponse<CaseApplication>>>(this.baseUrl, { params })
      .pipe(map(r => r.data));
  }

  getCase(id: string): Observable<CaseApplication> {
    return this.http.get<ApiResponse<CaseApplication>>(`${this.baseUrl}/${id}`)
      .pipe(map(r => r.data));
  }

  getExternalNotes(caseId: string): Observable<CaseNote[]> {
    return this.http.get<ApiResponse<CaseNote[]>>(`${this.baseUrl}/${caseId}/notes/external`)
      .pipe(map(r => r.data));
  }
}
