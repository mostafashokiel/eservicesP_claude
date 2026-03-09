import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  ApiResponse, ServiceDefinition, FieldDefinition, DocumentDefinition,
  FeeDefinition, ValidationRule, ConditionRule, ServiceVersionSnapshot,
  WorkflowDefinition, NotificationTemplate, ServiceAddonLink, FeeChangeRequest
} from '../models/metadata.models';

@Injectable({ providedIn: 'root' })
export class MetadataApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1/metadata';

  // --- Services ---

  listServices(): Observable<ServiceDefinition[]> {
    return this.http.get<ApiResponse<ServiceDefinition[]>>(`${this.base}/services`)
      .pipe(map(r => r.data));
  }

  getService(id: string): Observable<ServiceDefinition> {
    return this.http.get<ApiResponse<ServiceDefinition>>(`${this.base}/services/${id}`)
      .pipe(map(r => r.data));
  }

  createService(req: Partial<ServiceDefinition>): Observable<ServiceDefinition> {
    return this.http.post<ApiResponse<ServiceDefinition>>(`${this.base}/services`, req)
      .pipe(map(r => r.data));
  }

  updateService(id: string, req: Partial<ServiceDefinition>): Observable<ServiceDefinition> {
    return this.http.put<ApiResponse<ServiceDefinition>>(`${this.base}/services/${id}`, req)
      .pipe(map(r => r.data));
  }

  deleteService(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/services/${id}`)
      .pipe(map(() => undefined));
  }

  publishService(id: string): Observable<ServiceDefinition> {
    return this.http.put<ApiResponse<ServiceDefinition>>(`${this.base}/services/${id}/publish`, {})
      .pipe(map(r => r.data));
  }

  deprecateService(id: string): Observable<ServiceDefinition> {
    return this.http.put<ApiResponse<ServiceDefinition>>(`${this.base}/services/${id}/deprecate`, {})
      .pipe(map(r => r.data));
  }

  cloneService(id: string): Observable<ServiceDefinition> {
    return this.http.post<ApiResponse<ServiceDefinition>>(`${this.base}/services/${id}/clone`, {})
      .pipe(map(r => r.data));
  }

  // --- Fields ---

  addField(serviceId: string, req: Partial<FieldDefinition>): Observable<FieldDefinition> {
    return this.http.post<ApiResponse<FieldDefinition>>(
      `${this.base}/services/${serviceId}/fields`, req
    ).pipe(map(r => r.data));
  }

  updateField(serviceId: string, fieldId: string, req: Partial<FieldDefinition>): Observable<FieldDefinition> {
    return this.http.put<ApiResponse<FieldDefinition>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}`, req
    ).pipe(map(r => r.data));
  }

  deleteField(serviceId: string, fieldId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}`
    ).pipe(map(() => undefined));
  }

  // --- Documents ---

  addDocument(serviceId: string, req: Partial<DocumentDefinition>): Observable<DocumentDefinition> {
    return this.http.post<ApiResponse<DocumentDefinition>>(
      `${this.base}/services/${serviceId}/documents`, req
    ).pipe(map(r => r.data));
  }

  updateDocument(serviceId: string, docId: string, req: Partial<DocumentDefinition>): Observable<DocumentDefinition> {
    return this.http.put<ApiResponse<DocumentDefinition>>(
      `${this.base}/services/${serviceId}/documents/${docId}`, req
    ).pipe(map(r => r.data));
  }

  deleteDocument(serviceId: string, docId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/documents/${docId}`
    ).pipe(map(() => undefined));
  }

  // --- Fees ---

  addFee(serviceId: string, req: Partial<FeeDefinition>): Observable<FeeDefinition> {
    return this.http.post<ApiResponse<FeeDefinition>>(
      `${this.base}/services/${serviceId}/fees`, req
    ).pipe(map(r => r.data));
  }

  updateFee(serviceId: string, feeId: string, req: Partial<FeeDefinition>): Observable<FeeDefinition> {
    return this.http.put<ApiResponse<FeeDefinition>>(
      `${this.base}/services/${serviceId}/fees/${feeId}`, req
    ).pipe(map(r => r.data));
  }

  deleteFee(serviceId: string, feeId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/fees/${feeId}`
    ).pipe(map(() => undefined));
  }

  // --- Validation Rules ---

  listValidationRules(serviceId: string, fieldId: string): Observable<ValidationRule[]> {
    return this.http.get<ApiResponse<ValidationRule[]>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}/validation-rules`
    ).pipe(map(r => r.data));
  }

  addValidationRule(serviceId: string, fieldId: string, req: Partial<ValidationRule>): Observable<ValidationRule> {
    return this.http.post<ApiResponse<ValidationRule>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}/validation-rules`, req
    ).pipe(map(r => r.data));
  }

  deleteValidationRule(serviceId: string, fieldId: string, ruleId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}/validation-rules/${ruleId}`
    ).pipe(map(() => undefined));
  }

  // --- Condition Rules ---

  listConditionRules(serviceId: string, fieldId: string): Observable<ConditionRule[]> {
    return this.http.get<ApiResponse<ConditionRule[]>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}/condition-rules`
    ).pipe(map(r => r.data));
  }

  addConditionRule(serviceId: string, fieldId: string, req: Partial<ConditionRule>): Observable<ConditionRule> {
    return this.http.post<ApiResponse<ConditionRule>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}/condition-rules`, req
    ).pipe(map(r => r.data));
  }

  deleteConditionRule(serviceId: string, fieldId: string, ruleId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/fields/${fieldId}/condition-rules/${ruleId}`
    ).pipe(map(() => undefined));
  }

  // --- Version History (MESP-209) ---

  listVersions(serviceId: string): Observable<ServiceVersionSnapshot[]> {
    return this.http.get<ApiResponse<ServiceVersionSnapshot[]>>(
      `${this.base}/services/${serviceId}/versions`
    ).pipe(map(r => r.data));
  }

  getVersion(serviceId: string, versionNumber: number): Observable<ServiceVersionSnapshot> {
    return this.http.get<ApiResponse<ServiceVersionSnapshot>>(
      `${this.base}/services/${serviceId}/versions/${versionNumber}`
    ).pipe(map(r => r.data));
  }

  rollbackVersion(serviceId: string, versionNumber: number): Observable<ServiceDefinition> {
    return this.http.post<ApiResponse<ServiceDefinition>>(
      `${this.base}/services/${serviceId}/versions/${versionNumber}/rollback`, {}
    ).pipe(map(r => r.data));
  }

  // --- Preview API (MESP-211) ---

  previewService(serviceId: string): Observable<ServiceDefinition> {
    return this.http.get<ApiResponse<ServiceDefinition>>(
      `${this.base}/services/${serviceId}/preview`
    ).pipe(map(r => r.data));
  }

  // --- Workflows (MESP-203) ---

  listWorkflows(serviceId: string): Observable<WorkflowDefinition[]> {
    return this.http.get<ApiResponse<WorkflowDefinition[]>>(
      `${this.base}/services/${serviceId}/workflows`
    ).pipe(map(r => r.data));
  }

  createWorkflow(serviceId: string, req: Partial<WorkflowDefinition>): Observable<WorkflowDefinition> {
    return this.http.post<ApiResponse<WorkflowDefinition>>(
      `${this.base}/services/${serviceId}/workflows`, req
    ).pipe(map(r => r.data));
  }

  updateWorkflow(serviceId: string, workflowId: string, req: Partial<WorkflowDefinition>): Observable<WorkflowDefinition> {
    return this.http.put<ApiResponse<WorkflowDefinition>>(
      `${this.base}/services/${serviceId}/workflows/${workflowId}`, req
    ).pipe(map(r => r.data));
  }

  deleteWorkflow(serviceId: string, workflowId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/workflows/${workflowId}`
    ).pipe(map(() => undefined));
  }

  // --- Notification Templates (MESP-203) ---

  listNotifications(serviceId: string): Observable<NotificationTemplate[]> {
    return this.http.get<ApiResponse<NotificationTemplate[]>>(
      `${this.base}/services/${serviceId}/notifications`
    ).pipe(map(r => r.data));
  }

  createNotification(serviceId: string, req: Partial<NotificationTemplate>): Observable<NotificationTemplate> {
    return this.http.post<ApiResponse<NotificationTemplate>>(
      `${this.base}/services/${serviceId}/notifications`, req
    ).pipe(map(r => r.data));
  }

  updateNotification(serviceId: string, templateId: string, req: Partial<NotificationTemplate>): Observable<NotificationTemplate> {
    return this.http.put<ApiResponse<NotificationTemplate>>(
      `${this.base}/services/${serviceId}/notifications/${templateId}`, req
    ).pipe(map(r => r.data));
  }

  deleteNotification(serviceId: string, templateId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/notifications/${templateId}`
    ).pipe(map(() => undefined));
  }

  // --- Add-on Services (MESP-219) ---

  listAddons(serviceId: string): Observable<ServiceAddonLink[]> {
    return this.http.get<ApiResponse<ServiceAddonLink[]>>(
      `${this.base}/services/${serviceId}/addons`
    ).pipe(map(r => r.data));
  }

  addAddon(serviceId: string, req: { addonServiceId: string; linkType?: string; mandatory?: boolean }): Observable<ServiceAddonLink> {
    return this.http.post<ApiResponse<ServiceAddonLink>>(
      `${this.base}/services/${serviceId}/addons`, req
    ).pipe(map(r => r.data));
  }

  removeAddon(serviceId: string, linkId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(
      `${this.base}/services/${serviceId}/addons/${linkId}`
    ).pipe(map(() => undefined));
  }

  // --- Fee Change Requests (MESP-222) ---

  listFeeChanges(serviceId: string): Observable<FeeChangeRequest[]> {
    return this.http.get<ApiResponse<FeeChangeRequest[]>>(
      `${this.base}/services/${serviceId}/fee-changes`
    ).pipe(map(r => r.data));
  }

  createFeeChange(serviceId: string, req: { feeDefinitionId: string; proposedAmount: number; justification?: string }): Observable<FeeChangeRequest> {
    return this.http.post<ApiResponse<FeeChangeRequest>>(
      `${this.base}/services/${serviceId}/fee-changes`, req
    ).pipe(map(r => r.data));
  }

  listPendingFeeChanges(): Observable<FeeChangeRequest[]> {
    return this.http.get<ApiResponse<FeeChangeRequest[]>>(
      `${this.base}/fee-changes/pending`
    ).pipe(map(r => r.data));
  }

  reviewFeeChange(requestId: string, req: { approved: boolean; reviewComment?: string }): Observable<FeeChangeRequest> {
    return this.http.put<ApiResponse<FeeChangeRequest>>(
      `${this.base}/fee-changes/${requestId}/review`, req
    ).pipe(map(r => r.data));
  }
}
