import { Component, ChangeDetectionStrategy, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MetadataApiService } from '../../services/metadata-api.service';
import {
  ServiceDefinition, FieldDefinition, DocumentDefinition, FeeDefinition,
  FieldType, ValidationRule, ConditionRule, WorkflowDefinition, NotificationTemplate,
  ServiceAddonLink, FeeChangeRequest
} from '../../models/metadata.models';
import { FieldEditorDialogComponent } from '../../dialogs/field-editor-dialog.component';
import { DocumentEditorDialogComponent } from '../../dialogs/document-editor-dialog.component';
import { FeeEditorDialogComponent } from '../../dialogs/fee-editor-dialog.component';
import { RulesDialogComponent } from '../../dialogs/rules-dialog.component';
import { WorkflowEditorDialogComponent } from '../../dialogs/workflow-editor-dialog.component';
import { NotificationEditorDialogComponent } from '../../dialogs/notification-editor-dialog.component';

@Component({
  selector: 'admin-service-builder',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatTabsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule,
    MatChipsModule, MatSnackBarModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule, MatDividerModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (service()) {
      <div class="builder-header">
        <div>
          <h1>{{ service()!.nameEn }}</h1>
          <p class="subtitle">{{ service()!.serviceCode }} &middot; v{{ service()!.versionNumber }}
            &middot; <span class="chip" [class]="service()!.status.toLowerCase()">{{ service()!.status }}</span></p>
        </div>
        <div class="header-actions">
          <button mat-button (click)="previewForm()">
            <mat-icon>preview</mat-icon> Preview
          </button>
          <button mat-button (click)="viewVersions()">
            <mat-icon>history</mat-icon> Versions
          </button>
          @if (service()!.status === 'DRAFT') {
            <button mat-raised-button color="primary" (click)="publish()">
              <mat-icon>publish</mat-icon> Publish
            </button>
          }
          <button mat-button (click)="goBack()">
            <mat-icon>arrow_back</mat-icon> Back
          </button>
        </div>
      </div>

      <mat-tab-group animationDuration="200ms">
        <!-- Tab 1: Service Settings -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>settings</mat-icon>&nbsp;Settings</ng-template>
          <div class="tab-content">
            <mat-card>
              <mat-card-content>
                <form [formGroup]="settingsForm" class="settings-form">
                  <div class="row">
                    <mat-form-field appearance="outline" class="half-width">
                      <mat-label>Name (English)</mat-label>
                      <input matInput formControlName="nameEn" />
                    </mat-form-field>
                    <mat-form-field appearance="outline" class="half-width">
                      <mat-label>Name (Arabic)</mat-label>
                      <input matInput formControlName="nameAr" dir="rtl" />
                    </mat-form-field>
                  </div>
                  <div class="row">
                    <mat-form-field appearance="outline" class="half-width">
                      <mat-label>Description (English)</mat-label>
                      <textarea matInput formControlName="descriptionEn" rows="3"></textarea>
                    </mat-form-field>
                    <mat-form-field appearance="outline" class="half-width">
                      <mat-label>Description (Arabic)</mat-label>
                      <textarea matInput formControlName="descriptionAr" rows="3" dir="rtl"></textarea>
                    </mat-form-field>
                  </div>
                  <mat-form-field appearance="outline" style="width:300px">
                    <mat-label>Category</mat-label>
                    <mat-select formControlName="category">
                      <mat-option value="BUSINESS">Business</mat-option>
                      <mat-option value="HEALTH">Health</mat-option>
                      <mat-option value="EDUCATION">Education</mat-option>
                      <mat-option value="TRANSPORT">Transport</mat-option>
                      <mat-option value="HOUSING">Housing</mat-option>
                      <mat-option value="GOVERNMENT">Government</mat-option>
                    </mat-select>
                  </mat-form-field>
                  <div>
                    <button mat-raised-button color="primary" [disabled]="settingsForm.pristine"
                            (click)="saveSettings()">
                      <mat-icon>save</mat-icon> Save Settings
                    </button>
                  </div>
                </form>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>

        <!-- Tab 2: Fields -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>text_fields</mat-icon>&nbsp;Fields ({{ service()!.fields.length }})</ng-template>
          <div class="tab-content">
            <div class="tab-toolbar">
              <button mat-raised-button color="primary" (click)="addField()">
                <mat-icon>add</mat-icon> Add Field
              </button>
            </div>
            @if (service()!.fields.length === 0) {
              <mat-card class="empty-tab">
                <mat-card-content>
                  <mat-icon>text_fields</mat-icon>
                  <p>No fields yet. Add fields to define the application form.</p>
                </mat-card-content>
              </mat-card>
            } @else {
              <div class="field-list">
                @for (field of service()!.fields; track field.id; let i = $index) {
                  <mat-card class="field-card">
                    <div class="field-row">
                      <div class="field-order">{{ i + 1 }}</div>
                      <div class="field-info">
                        <div class="field-name">
                          {{ field.labelEn }}
                          <span class="field-arabic">{{ field.labelAr }}</span>
                        </div>
                        <div class="field-meta">
                          <span class="chip field-type">{{ field.fieldType }}</span>
                          <span class="chip key">{{ field.fieldKey }}</span>
                          @if (field.required) { <span class="chip required">Required</span> }
                          @if (field.minLength || field.maxLength) {
                            <span class="chip">{{ field.minLength || 0 }}-{{ field.maxLength || '∞' }} chars</span>
                          }
                          @if (field.optionsJson) { <span class="chip">Has options</span> }
                        </div>
                      </div>
                      <div class="field-actions">
                        <button mat-icon-button matTooltip="Validation & Condition Rules"
                                (click)="openRulesDialog(field)">
                          <mat-icon>rule</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Edit field"
                                (click)="editField(field)">
                          <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Delete field" color="warn"
                                (click)="deleteField(field)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    </div>
                  </mat-card>
                }
              </div>
            }
          </div>
        </mat-tab>

        <!-- Tab 3: Documents -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>description</mat-icon>&nbsp;Documents ({{ service()!.documents.length }})</ng-template>
          <div class="tab-content">
            <div class="tab-toolbar">
              <button mat-raised-button color="primary" (click)="addDocument()">
                <mat-icon>add</mat-icon> Add Document
              </button>
            </div>
            @if (service()!.documents.length === 0) {
              <mat-card class="empty-tab">
                <mat-card-content>
                  <mat-icon>description</mat-icon>
                  <p>No documents required. Add document requirements for applicants.</p>
                </mat-card-content>
              </mat-card>
            } @else {
              <div class="field-list">
                @for (doc of service()!.documents; track doc.id) {
                  <mat-card class="field-card">
                    <div class="field-row">
                      <mat-icon class="item-icon">description</mat-icon>
                      <div class="field-info">
                        <div class="field-name">
                          {{ doc.nameEn }}
                          <span class="field-arabic">{{ doc.nameAr }}</span>
                        </div>
                        <div class="field-meta">
                          <span class="chip key">{{ doc.documentCode }}</span>
                          @if (doc.required) { <span class="chip required">Required</span> }
                          <span class="chip">Max {{ (doc.maxSizeBytes / 1048576) | number:'1.0-0' }}MB</span>
                          <span class="chip">{{ doc.allowedMimeTypes }}</span>
                        </div>
                      </div>
                      <div class="field-actions">
                        <button mat-icon-button matTooltip="Edit" (click)="editDocument(doc)">
                          <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Delete" color="warn"
                                (click)="deleteDocument(doc)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    </div>
                  </mat-card>
                }
              </div>
            }
          </div>
        </mat-tab>

        <!-- Tab 4: Fees -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>payments</mat-icon>&nbsp;Fees ({{ service()!.fees.length }})</ng-template>
          <div class="tab-content">
            <div class="tab-toolbar">
              <button mat-raised-button color="primary" (click)="addFee()">
                <mat-icon>add</mat-icon> Add Fee
              </button>
            </div>
            @if (service()!.fees.length === 0) {
              <mat-card class="empty-tab">
                <mat-card-content>
                  <mat-icon>payments</mat-icon>
                  <p>No fees defined. Add fees that applicants need to pay.</p>
                </mat-card-content>
              </mat-card>
            } @else {
              <div class="field-list">
                @for (fee of service()!.fees; track fee.id) {
                  <mat-card class="field-card">
                    <div class="field-row">
                      <mat-icon class="item-icon">payments</mat-icon>
                      <div class="field-info">
                        <div class="field-name">
                          {{ fee.nameEn }}
                          <span class="field-arabic">{{ fee.nameAr }}</span>
                        </div>
                        <div class="field-meta">
                          <span class="chip key">{{ fee.feeCode }}</span>
                          <span class="chip amount">{{ fee.amount | number:'1.2-2' }} {{ fee.currency }}</span>
                          @if (fee.mandatory) { <span class="chip required">Mandatory</span> }
                        </div>
                      </div>
                      <div class="field-actions">
                        <button mat-icon-button matTooltip="Request fee change" (click)="requestFeeChange(fee)">
                          <mat-icon>price_change</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Edit" (click)="editFee(fee)">
                          <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Delete" color="warn"
                                (click)="deleteFee(fee)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    </div>
                  </mat-card>
                }
                <mat-card class="total-card">
                  <mat-card-content>
                    <strong>Total Mandatory Fees:</strong>
                    <span class="total-amount">
                      {{ totalFees() | number:'1.2-2' }} AED
                    </span>
                  </mat-card-content>
                </mat-card>
              </div>
            }
          </div>
        </mat-tab>
        <!-- Tab 5: Workflows (MESP-203) -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>account_tree</mat-icon>&nbsp;Workflows ({{ workflows().length }})</ng-template>
          <div class="tab-content">
            <div class="tab-toolbar">
              <button mat-raised-button color="primary" (click)="addWorkflow()">
                <mat-icon>add</mat-icon> Add Workflow
              </button>
            </div>
            @if (workflows().length === 0) {
              <mat-card class="empty-tab">
                <mat-card-content>
                  <mat-icon>account_tree</mat-icon>
                  <p>No workflows defined. Add workflow definitions for this service.</p>
                </mat-card-content>
              </mat-card>
            } @else {
              <div class="field-list">
                @for (wf of workflows(); track wf.id) {
                  <mat-card class="field-card">
                    <div class="field-row">
                      <mat-icon class="item-icon">account_tree</mat-icon>
                      <div class="field-info">
                        <div class="field-name">
                          {{ wf.nameEn }}
                          <span class="field-arabic">{{ wf.nameAr }}</span>
                        </div>
                        <div class="field-meta">
                          <span class="chip key">{{ wf.workflowCode }}</span>
                          <span class="chip" [class]="wf.status.toLowerCase()">{{ wf.status }}</span>
                          @if (wf.bpmnXml) { <span class="chip">Has BPMN</span> }
                        </div>
                      </div>
                      <div class="field-actions">
                        <button mat-icon-button matTooltip="Edit" (click)="editWorkflow(wf)">
                          <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Delete" color="warn" (click)="deleteWorkflow(wf)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    </div>
                  </mat-card>
                }
              </div>
            }
          </div>
        </mat-tab>

        <!-- Tab 6: Notifications (MESP-203) -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>notifications</mat-icon>&nbsp;Notifications ({{ notifications().length }})</ng-template>
          <div class="tab-content">
            <div class="tab-toolbar">
              <button mat-raised-button color="primary" (click)="addNotification()">
                <mat-icon>add</mat-icon> Add Template
              </button>
            </div>
            @if (notifications().length === 0) {
              <mat-card class="empty-tab">
                <mat-card-content>
                  <mat-icon>notifications</mat-icon>
                  <p>No notification templates. Add templates to configure service notifications.</p>
                </mat-card-content>
              </mat-card>
            } @else {
              <div class="field-list">
                @for (nt of notifications(); track nt.id) {
                  <mat-card class="field-card">
                    <div class="field-row">
                      <mat-icon class="item-icon">{{ getChannelIcon(nt.channel) }}</mat-icon>
                      <div class="field-info">
                        <div class="field-name">
                          {{ nt.nameEn }}
                          <span class="field-arabic">{{ nt.nameAr }}</span>
                        </div>
                        <div class="field-meta">
                          <span class="chip key">{{ nt.templateCode }}</span>
                          <span class="chip field-type">{{ nt.channel }}</span>
                          @if (nt.triggerEvent) { <span class="chip">{{ nt.triggerEvent }}</span> }
                          @if (!nt.active) { <span class="chip" style="background:#fce4ec;color:#c62828">Inactive</span> }
                        </div>
                      </div>
                      <div class="field-actions">
                        <button mat-icon-button matTooltip="Edit" (click)="editNotification(nt)">
                          <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button matTooltip="Delete" color="warn" (click)="deleteNotification(nt)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    </div>
                  </mat-card>
                }
              </div>
            }
          </div>
        </mat-tab>

        <!-- Tab 7: Add-on Services (MESP-219) -->
        <mat-tab>
          <ng-template mat-tab-label><mat-icon>extension</mat-icon>&nbsp;Add-ons ({{ addons().length }})</ng-template>
          <div class="tab-content">
            <div class="tab-toolbar">
              <button mat-raised-button color="primary" (click)="linkAddon()">
                <mat-icon>link</mat-icon> Link Add-on Service
              </button>
            </div>
            @if (addons().length === 0) {
              <mat-card class="empty-tab">
                <mat-card-content>
                  <mat-icon>extension</mat-icon>
                  <p>No add-on services linked. Link related or prerequisite services.</p>
                </mat-card-content>
              </mat-card>
            } @else {
              <div class="field-list">
                @for (addon of addons(); track addon.id) {
                  <mat-card class="field-card">
                    <div class="field-row">
                      <mat-icon class="item-icon">extension</mat-icon>
                      <div class="field-info">
                        <div class="field-name">
                          {{ addon.addonServiceNameEn }}
                          <span class="field-arabic">{{ addon.addonServiceNameAr }}</span>
                        </div>
                        <div class="field-meta">
                          <span class="chip key">{{ addon.addonServiceCode }}</span>
                          <span class="chip field-type">{{ addon.linkType }}</span>
                          @if (addon.mandatory) { <span class="chip required">Mandatory</span> }
                        </div>
                      </div>
                      <div class="field-actions">
                        <button mat-icon-button matTooltip="Unlink" color="warn" (click)="unlinkAddon(addon)">
                          <mat-icon>link_off</mat-icon>
                        </button>
                      </div>
                    </div>
                  </mat-card>
                }
              </div>
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    } @else {
      <mat-card class="empty-tab">
        <mat-card-content>
          <p>Service not found. <a routerLink="/services">Back to catalog</a></p>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .builder-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
    .builder-header h1 { margin: 0; color: #1a237e; }
    .subtitle { color: #666; margin: 4px 0 0; }
    .header-actions { display: flex; gap: 8px; align-items: center; }
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 500; display: inline-block; }
    .chip.draft { background: #fff3e0; color: #e65100; }
    .chip.published { background: #e8f5e9; color: #2e7d32; }
    .chip.deprecated { background: #fce4ec; color: #c62828; }
    .chip.field-type { background: #ede7f6; color: #4527a0; }
    .chip.key { background: #eceff1; color: #37474f; font-family: monospace; }
    .chip.required { background: #ffcdd2; color: #c62828; }
    .chip.amount { background: #e8f5e9; color: #2e7d32; font-family: monospace; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .tab-content { padding: 16px 0; }
    .tab-toolbar { margin-bottom: 16px; }
    .settings-form { display: flex; flex-direction: column; gap: 4px; }
    .row { display: flex; gap: 16px; }
    .half-width { flex: 1; }
    .field-list { display: flex; flex-direction: column; gap: 8px; }
    .field-card { padding: 4px 16px; }
    .field-row { display: flex; align-items: center; gap: 16px; }
    .field-order { width: 28px; height: 28px; border-radius: 50%; background: #e8eaf6; color: #3f51b5;
                   display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem; flex-shrink: 0; }
    .item-icon { color: #666; flex-shrink: 0; }
    .field-info { flex: 1; min-width: 0; }
    .field-name { font-weight: 500; }
    .field-arabic { color: #888; font-size: 0.9rem; margin-inline-start: 8px; }
    .field-meta { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; }
    .field-actions { display: flex; gap: 0; flex-shrink: 0; }
    .empty-tab { text-align: center; padding: 2rem; }
    .empty-tab mat-icon { font-size: 48px; width: 48px; height: 48px; color: #bdbdbd; }
    .total-card { background: #f5f5f5; }
    .total-card mat-card-content { display: flex; justify-content: space-between; align-items: center; }
    .total-amount { font-size: 1.2rem; font-weight: 600; color: #2e7d32; font-family: monospace; }
  `],
})
export class ServiceBuilderComponent implements OnInit {
  private readonly api = inject(MetadataApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  service = signal<ServiceDefinition | null>(null);
  loading = signal(true);
  workflows = signal<WorkflowDefinition[]>([]);
  notifications = signal<NotificationTemplate[]>([]);
  addons = signal<ServiceAddonLink[]>([]);
  feeChanges = signal<FeeChangeRequest[]>([]);
  allServices = signal<ServiceDefinition[]>([]);

  settingsForm = new FormGroup({
    nameEn: new FormControl('', Validators.required),
    nameAr: new FormControl('', Validators.required),
    descriptionEn: new FormControl(''),
    descriptionAr: new FormControl(''),
    category: new FormControl(''),
  });

  totalFees = computed(() => {
    const svc = this.service();
    if (!svc) return 0;
    return svc.fees.filter(f => f.mandatory).reduce((sum, f) => sum + f.amount, 0);
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadService(id);
    } else {
      this.loading.set(false);
    }
  }

  loadService(id: string) {
    this.loading.set(true);
    this.api.getService(id).subscribe({
      next: (svc) => {
        this.service.set(svc);
        this.settingsForm.patchValue({
          nameEn: svc.nameEn,
          nameAr: svc.nameAr,
          descriptionEn: svc.descriptionEn,
          descriptionAr: svc.descriptionAr,
          category: svc.category,
        });
        this.settingsForm.markAsPristine();
        this.loading.set(false);
        this.loadWorkflows(id);
        this.loadNotifications(id);
        this.loadAddons(id);
        this.loadFeeChanges(id);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Failed to load service', 'Close', { duration: 3000 });
      },
    });
    this.api.listServices().subscribe(svcs => this.allServices.set(svcs));
  }

  loadWorkflows(id: string) {
    this.api.listWorkflows(id).subscribe({ next: (data) => this.workflows.set(data) });
  }

  loadNotifications(id: string) {
    this.api.listNotifications(id).subscribe({ next: (data) => this.notifications.set(data) });
  }

  loadAddons(id: string) {
    this.api.listAddons(id).subscribe({ next: (data) => this.addons.set(data) });
  }

  loadFeeChanges(id: string) {
    this.api.listFeeChanges(id).subscribe({ next: (data) => this.feeChanges.set(data) });
  }

  reload() {
    const svc = this.service();
    if (svc) this.loadService(svc.id);
  }

  saveSettings() {
    const svc = this.service();
    if (!svc) return;
    this.api.updateService(svc.id, this.settingsForm.value as any).subscribe({
      next: () => {
        this.snackBar.open('Settings saved', 'Close', { duration: 2000 });
        this.reload();
      },
      error: () => this.snackBar.open('Failed to save', 'Close', { duration: 3000 }),
    });
  }

  publish() {
    const svc = this.service();
    if (!svc) return;
    this.api.publishService(svc.id).subscribe({
      next: () => {
        this.snackBar.open('Service published!', 'Close', { duration: 3000 });
        this.reload();
      },
      error: () => this.snackBar.open('Failed to publish', 'Close', { duration: 3000 }),
    });
  }

  previewForm() {
    const svc = this.service();
    if (svc) this.router.navigate(['/preview', svc.id]);
  }

  goBack() {
    this.router.navigate(['/services']);
  }

  // --- Field CRUD ---

  addField() {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(FieldEditorDialogComponent, {
      width: '640px',
      data: { field: null, existingFields: svc.fields },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.addField(svc.id, result).subscribe({
          next: () => { this.snackBar.open('Field added', 'Close', { duration: 2000 }); this.reload(); },
          error: () => this.snackBar.open('Failed to add field', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  editField(field: FieldDefinition) {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(FieldEditorDialogComponent, {
      width: '640px',
      data: { field, existingFields: svc.fields },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.updateField(svc.id, field.id, result).subscribe({
          next: () => { this.snackBar.open('Field updated', 'Close', { duration: 2000 }); this.reload(); },
          error: () => this.snackBar.open('Failed to update field', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  deleteField(field: FieldDefinition) {
    const svc = this.service();
    if (!svc || !confirm(`Delete field "${field.labelEn}"?`)) return;
    this.api.deleteField(svc.id, field.id).subscribe({
      next: () => { this.snackBar.open('Field deleted', 'Close', { duration: 2000 }); this.reload(); },
      error: () => this.snackBar.open('Failed to delete field', 'Close', { duration: 3000 }),
    });
  }

  openRulesDialog(field: FieldDefinition) {
    const svc = this.service();
    if (!svc) return;
    this.dialog.open(RulesDialogComponent, {
      width: '720px',
      data: { serviceId: svc.id, field, allFields: svc.fields },
    });
  }

  // --- Document CRUD ---

  addDocument() {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(DocumentEditorDialogComponent, {
      width: '560px', data: { document: null },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.addDocument(svc.id, result).subscribe({
          next: () => { this.snackBar.open('Document added', 'Close', { duration: 2000 }); this.reload(); },
          error: () => this.snackBar.open('Failed to add document', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  editDocument(doc: DocumentDefinition) {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(DocumentEditorDialogComponent, {
      width: '560px', data: { document: doc },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.updateDocument(svc.id, doc.id, result).subscribe({
          next: () => { this.snackBar.open('Document updated', 'Close', { duration: 2000 }); this.reload(); },
          error: () => this.snackBar.open('Failed to update document', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  deleteDocument(doc: DocumentDefinition) {
    const svc = this.service();
    if (!svc || !confirm(`Delete document "${doc.nameEn}"?`)) return;
    this.api.deleteDocument(svc.id, doc.id).subscribe({
      next: () => { this.snackBar.open('Document deleted', 'Close', { duration: 2000 }); this.reload(); },
      error: () => this.snackBar.open('Failed to delete document', 'Close', { duration: 3000 }),
    });
  }

  // --- Fee CRUD ---

  addFee() {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(FeeEditorDialogComponent, {
      width: '560px', data: { fee: null },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.addFee(svc.id, result).subscribe({
          next: () => { this.snackBar.open('Fee added', 'Close', { duration: 2000 }); this.reload(); },
          error: () => this.snackBar.open('Failed to add fee', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  editFee(fee: FeeDefinition) {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(FeeEditorDialogComponent, {
      width: '560px', data: { fee },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.updateFee(svc.id, fee.id, result).subscribe({
          next: () => { this.snackBar.open('Fee updated', 'Close', { duration: 2000 }); this.reload(); },
          error: () => this.snackBar.open('Failed to update fee', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  deleteFee(fee: FeeDefinition) {
    const svc = this.service();
    if (!svc || !confirm(`Delete fee "${fee.nameEn}"?`)) return;
    this.api.deleteFee(svc.id, fee.id).subscribe({
      next: () => { this.snackBar.open('Fee deleted', 'Close', { duration: 2000 }); this.reload(); },
      error: () => this.snackBar.open('Failed to delete fee', 'Close', { duration: 3000 }),
    });
  }

  viewVersions() {
    const svc = this.service();
    if (svc) this.router.navigate(['/versions', svc.id]);
  }

  // --- Workflow CRUD (MESP-203) ---

  addWorkflow() {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(WorkflowEditorDialogComponent, {
      width: '640px', data: { workflow: null },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.createWorkflow(svc.id, result).subscribe({
          next: () => { this.snackBar.open('Workflow added', 'Close', { duration: 2000 }); this.loadWorkflows(svc.id); },
          error: () => this.snackBar.open('Failed to add workflow', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  editWorkflow(wf: WorkflowDefinition) {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(WorkflowEditorDialogComponent, {
      width: '640px', data: { workflow: wf },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.updateWorkflow(svc.id, wf.id, result).subscribe({
          next: () => { this.snackBar.open('Workflow updated', 'Close', { duration: 2000 }); this.loadWorkflows(svc.id); },
          error: () => this.snackBar.open('Failed to update workflow', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  deleteWorkflow(wf: WorkflowDefinition) {
    const svc = this.service();
    if (!svc || !confirm(`Delete workflow "${wf.nameEn}"?`)) return;
    this.api.deleteWorkflow(svc.id, wf.id).subscribe({
      next: () => { this.snackBar.open('Workflow deleted', 'Close', { duration: 2000 }); this.loadWorkflows(svc.id); },
      error: () => this.snackBar.open('Failed to delete workflow', 'Close', { duration: 3000 }),
    });
  }

  getChannelIcon(channel: string): string {
    const icons: Record<string, string> = {
      'EMAIL': 'email', 'SMS': 'sms', 'PUSH': 'notifications_active', 'IN_APP': 'message',
    };
    return icons[channel] || 'notifications';
  }

  // --- Notification Template CRUD (MESP-203) ---

  addNotification() {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(NotificationEditorDialogComponent, {
      width: '680px', data: { template: null },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.createNotification(svc.id, result).subscribe({
          next: () => { this.snackBar.open('Template added', 'Close', { duration: 2000 }); this.loadNotifications(svc.id); },
          error: () => this.snackBar.open('Failed to add template', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  editNotification(nt: NotificationTemplate) {
    const svc = this.service();
    if (!svc) return;
    const dialogRef = this.dialog.open(NotificationEditorDialogComponent, {
      width: '680px', data: { template: nt },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.updateNotification(svc.id, nt.id, result).subscribe({
          next: () => { this.snackBar.open('Template updated', 'Close', { duration: 2000 }); this.loadNotifications(svc.id); },
          error: () => this.snackBar.open('Failed to update template', 'Close', { duration: 3000 }),
        });
      }
    });
  }

  deleteNotification(nt: NotificationTemplate) {
    const svc = this.service();
    if (!svc || !confirm(`Delete template "${nt.nameEn}"?`)) return;
    this.api.deleteNotification(svc.id, nt.id).subscribe({
      next: () => { this.snackBar.open('Template deleted', 'Close', { duration: 2000 }); this.loadNotifications(svc.id); },
      error: () => this.snackBar.open('Failed to delete template', 'Close', { duration: 3000 }),
    });
  }

  // --- Add-on Services (MESP-219) ---

  linkAddon() {
    const svc = this.service();
    if (!svc) return;
    const currentAddons = this.addons().map(a => a.addonServiceId);
    const available = this.allServices().filter(s => s.id !== svc.id && !currentAddons.includes(s.id));
    if (available.length === 0) {
      this.snackBar.open('No available services to link', 'Close', { duration: 3000 });
      return;
    }
    const names = available.map((s, i) => `${i + 1}. ${s.nameEn} (${s.serviceCode})`).join('\n');
    const choice = prompt(`Select add-on service (enter number):\n${names}`);
    if (!choice) return;
    const idx = parseInt(choice, 10) - 1;
    if (idx < 0 || idx >= available.length) { this.snackBar.open('Invalid selection', 'Close', { duration: 2000 }); return; }
    const selected = available[idx];
    this.api.addAddon(svc.id, { addonServiceId: selected.id }).subscribe({
      next: () => { this.snackBar.open(`Linked "${selected.nameEn}"`, 'Close', { duration: 2000 }); this.loadAddons(svc.id); },
      error: (err) => this.snackBar.open('Failed to link add-on', 'Close', { duration: 3000 }),
    });
  }

  unlinkAddon(addon: ServiceAddonLink) {
    const svc = this.service();
    if (!svc || !confirm(`Unlink "${addon.addonServiceNameEn}"?`)) return;
    this.api.removeAddon(svc.id, addon.id).subscribe({
      next: () => { this.snackBar.open('Add-on unlinked', 'Close', { duration: 2000 }); this.loadAddons(svc.id); },
      error: () => this.snackBar.open('Failed to unlink', 'Close', { duration: 3000 }),
    });
  }

  // --- Fee Change Request (MESP-222) ---

  requestFeeChange(fee: FeeDefinition) {
    const svc = this.service();
    if (!svc) return;
    const amountStr = prompt(`New amount for "${fee.nameEn}" (current: ${fee.amount}):`);
    if (!amountStr) return;
    const proposedAmount = parseFloat(amountStr);
    if (isNaN(proposedAmount) || proposedAmount <= 0) {
      this.snackBar.open('Invalid amount', 'Close', { duration: 2000 });
      return;
    }
    const justification = prompt('Justification for change:') || '';
    this.api.createFeeChange(svc.id, { feeDefinitionId: fee.id, proposedAmount, justification }).subscribe({
      next: () => { this.snackBar.open('Fee change requested', 'Close', { duration: 3000 }); this.loadFeeChanges(svc.id); },
      error: () => this.snackBar.open('Failed to create request', 'Close', { duration: 3000 }),
    });
  }
}
