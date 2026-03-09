import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { UserProfile, Role, CreateUserRequest, AuthorizeResponse, PageResponse } from '../models/iam.models';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class IamApiService {
  private readonly baseUrl = '/api/v1/iam';

  constructor(private http: HttpClient) {}

  listUsers(page = 0, size = 20): Observable<PageResponse<UserProfile>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<UserProfile>>>(`${this.baseUrl}/users`, { params })
      .pipe(map(r => r.data));
  }

  getUser(id: string): Observable<UserProfile> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.baseUrl}/users/${id}`)
      .pipe(map(r => r.data));
  }

  createUser(request: CreateUserRequest): Observable<UserProfile> {
    return this.http.post<ApiResponse<UserProfile>>(`${this.baseUrl}/users`, request)
      .pipe(map(r => r.data));
  }

  assignRoles(userId: string, roleIds: string[]): Observable<UserProfile> {
    return this.http.post<ApiResponse<UserProfile>>(`${this.baseUrl}/users/${userId}/roles`, { roleIds })
      .pipe(map(r => r.data));
  }

  revokeRole(userId: string, roleId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${userId}/roles/${roleId}`);
  }

  listRoles(): Observable<Role[]> {
    return this.http.get<ApiResponse<Role[]>>(`${this.baseUrl}/roles`)
      .pipe(map(r => r.data));
  }

  authorize(userId: string, resource: string, action: string): Observable<AuthorizeResponse> {
    const params = new HttpParams()
      .set('userId', userId)
      .set('resource', resource)
      .set('action', action);
    return this.http.get<ApiResponse<AuthorizeResponse>>(`${this.baseUrl}/authorize`, { params })
      .pipe(map(r => r.data));
  }
}
