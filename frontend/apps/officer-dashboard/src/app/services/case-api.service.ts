import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  CaseApplication, CaseStatistics, CaseDocument, CaseNote,
  CaseAssignment, PageResponse, CaseStatus,
} from '../models/case.models';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class CaseApiService {
  private readonly baseUrl = '/api/v1/cases';

  constructor(private http: HttpClient) {}

  listCases(status?: CaseStatus, page = 0, size = 20): Observable<PageResponse<CaseApplication>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<PageResponse<CaseApplication>>>(this.baseUrl, { params })
      .pipe(map(r => r.data));
  }

  getCase(id: string): Observable<CaseApplication> {
    return this.http.get<ApiResponse<CaseApplication>>(`${this.baseUrl}/${id}`)
      .pipe(map(r => r.data));
  }

  getStatistics(): Observable<CaseStatistics> {
    return this.http.get<ApiResponse<CaseStatistics>>(`${this.baseUrl}/statistics`)
      .pipe(map(r => r.data));
  }

  transitionCase(id: string, targetStatus: string, actorId: string, actorName: string, reason?: string): Observable<CaseApplication> {
    return this.http.post<ApiResponse<CaseApplication>>(`${this.baseUrl}/${id}/transition`, {
      targetStatus, actorId, actorName, reason,
    }).pipe(map(r => r.data));
  }

  assignOfficer(caseId: string, officerId: string, officerName: string): Observable<CaseAssignment> {
    return this.http.post<ApiResponse<CaseAssignment>>(`${this.baseUrl}/${caseId}/assignments`, {
      officerId, officerName,
    }).pipe(map(r => r.data));
  }

  addNote(caseId: string, content: string, visibility: string, authorId: string, authorName: string): Observable<CaseNote> {
    return this.http.post<ApiResponse<CaseNote>>(`${this.baseUrl}/${caseId}/notes`, {
      content, visibility, authorId, authorName,
    }).pipe(map(r => r.data));
  }

  listNotes(caseId: string): Observable<CaseNote[]> {
    return this.http.get<ApiResponse<CaseNote[]>>(`${this.baseUrl}/${caseId}/notes`)
      .pipe(map(r => r.data));
  }

  listDocuments(caseId: string): Observable<CaseDocument[]> {
    return this.http.get<ApiResponse<CaseDocument[]>>(`${this.baseUrl}/${caseId}/documents`)
      .pipe(map(r => r.data));
  }
}
