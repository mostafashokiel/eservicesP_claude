import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { IamApiService } from '../../services/iam-api.service';
import { UserProfile, Role } from '../../models/iam.models';

@Component({
  selector: 'officer-user-detail',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule, MatSelectModule, MatFormFieldModule,
    MatDividerModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button mat-button (click)="router.navigate(['/users'])">
      <mat-icon>arrow_back</mat-icon> Back to Users
    </button>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40" /></div>
    } @else if (user()) {
      <div class="detail-header">
        <div>
          <h1>{{ user()!.displayName }}</h1>
          <p class="subtitle">{{ user()!.email }}</p>
        </div>
        <span class="status-chip large" [class]="user()!.status.toLowerCase()">{{ user()!.status }}</span>
      </div>

      <!-- User Info Card -->
      <mat-card class="info-card">
        <mat-card-header><mat-card-title>User Information</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Display Name</span>
              <span class="info-value">{{ user()!.displayName }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Email</span>
              <span class="info-value">{{ user()!.email }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Phone</span>
              <span class="info-value">{{ user()!.phone || 'Not provided' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Status</span>
              <span class="info-value">
                <span class="status-chip" [class]="user()!.status.toLowerCase()">{{ user()!.status }}</span>
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">Keycloak ID</span>
              <span class="info-value mono">{{ user()!.keycloakId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">User ID</span>
              <span class="info-value mono">{{ user()!.id }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Created At</span>
              <span class="info-value">{{ user()!.createdAt | date:'medium' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Updated At</span>
              <span class="info-value">{{ user()!.updatedAt | date:'medium' }}</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Current Roles -->
      <mat-card class="roles-card">
        <mat-card-header><mat-card-title>Current Roles</mat-card-title></mat-card-header>
        <mat-card-content>
          @if (user()!.roles.length === 0) {
            <p class="empty-text">No roles assigned to this user.</p>
          } @else {
            <div class="roles-list">
              @for (role of user()!.roles; track role.id) {
                <div class="role-item">
                  <div class="role-info">
                    <span class="role-chip" [class]="role.roleName.toLowerCase()">{{ role.roleName }}</span>
                    <span class="role-desc">{{ role.description }}</span>
                  </div>
                  <button mat-icon-button color="warn" (click)="revokeRole(role)"
                          [disabled]="revoking()">
                    <mat-icon>remove_circle</mat-icon>
                  </button>
                </div>
              }
            </div>
          }
        </mat-card-content>
      </mat-card>

      <!-- Assign Role -->
      <mat-card class="assign-card">
        <mat-card-header><mat-card-title>Assign Role</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="assign-row">
            <mat-form-field appearance="outline" class="role-select">
              <mat-label>Select Role</mat-label>
              <mat-select [(ngModel)]="selectedRoleId">
                @for (role of availableRoles(); track role.id) {
                  <mat-option [value]="role.id">{{ role.roleName }} — {{ role.description }}</mat-option>
                }
                @if (availableRoles().length === 0) {
                  <mat-option disabled>No additional roles available</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="assignRole()"
                    [disabled]="!selectedRoleId || assigning()">
              <mat-icon>add_circle</mat-icon> Assign
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Permissions Summary -->
      @if (user()!.roles.length > 0) {
        <mat-card>
          <mat-card-header><mat-card-title>Permissions Summary</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="permissions-grid">
              @for (role of user()!.roles; track role.id) {
                @for (perm of role.permissions; track perm.id) {
                  <div class="perm-item">
                    <mat-icon class="perm-icon">check_circle</mat-icon>
                    <span class="perm-resource">{{ perm.resource }}</span>
                    <span class="perm-action">{{ perm.action }}</span>
                    <span class="perm-desc">{{ perm.description }}</span>
                  </div>
                }
              }
            </div>
          </mat-card-content>
        </mat-card>
      }
    } @else {
      <mat-card>
        <mat-card-content>
          <p class="empty-text">User not found.</p>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; margin: 16px 0; }
    .detail-header h1 { margin: 0; color: #1a237e; }
    .subtitle { color: #666; margin: 4px 0 0; }
    .status-chip {
      padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;
    }
    .status-chip.large { font-size: 1rem; padding: 6px 16px; }
    .status-chip.active { background: #e8f5e9; color: #2e7d32; }
    .status-chip.inactive { background: #fce4ec; color: #c62828; }
    .status-chip.suspended { background: #fff3e0; color: #e65100; }
    mat-card { margin-bottom: 16px; }
    .info-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px; padding-top: 8px;
    }
    .info-item { display: flex; flex-direction: column; gap: 4px; }
    .info-label { font-size: 0.8rem; color: #999; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-value { font-size: 1rem; color: #333; }
    .info-value.mono { font-family: monospace; font-size: 0.85rem; color: #666; word-break: break-all; }
    .roles-list { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; }
    .role-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 8px 12px; border-radius: 8px; background: #fafafa;
    }
    .role-info { display: flex; align-items: center; gap: 12px; }
    .role-chip {
      padding: 4px 12px; border-radius: 12px; font-size: 0.8rem;
      font-weight: 600; text-transform: uppercase;
    }
    .role-chip.citizen { background: #e8f5e9; color: #2e7d32; }
    .role-chip.officer { background: #e3f2fd; color: #1565c0; }
    .role-chip.supervisor { background: #fff3e0; color: #e65100; }
    .role-chip.admin { background: #f3e5f5; color: #6a1b9a; }
    .role-chip.super_admin { background: #fce4ec; color: #c62828; }
    .role-desc { font-size: 0.85rem; color: #666; }
    .empty-text { text-align: center; color: #999; padding: 1rem; }
    .assign-row { display: flex; gap: 12px; align-items: center; }
    .role-select { flex: 1; }
    .permissions-grid { display: flex; flex-direction: column; gap: 6px; padding-top: 8px; }
    .perm-item { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; }
    .perm-icon { color: #2e7d32; font-size: 18px; width: 18px; height: 18px; }
    .perm-resource { font-weight: 600; color: #1a237e; }
    .perm-action { color: #666; }
    .perm-desc { color: #999; margin-inline-start: auto; }
  `],
})
export class UserDetailComponent implements OnInit {
  private readonly api = inject(IamApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);
  readonly router = inject(Router);

  user = signal<UserProfile | null>(null);
  allRoles = signal<Role[]>([]);
  availableRoles = signal<Role[]>([]);
  loading = signal(true);
  assigning = signal(false);
  revoking = signal(false);
  selectedRoleId: string | null = null;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadUser(id);
      this.loadRoles();
    }
  }

  loadUser(id: string) {
    this.loading.set(true);
    this.api.getUser(id).subscribe({
      next: (u) => {
        this.user.set(u);
        this.loading.set(false);
        this.updateAvailableRoles();
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Failed to load user details.', 'Close', { duration: 5000 });
      },
    });
  }

  loadRoles() {
    this.api.listRoles().subscribe({
      next: (roles) => {
        this.allRoles.set(roles);
        this.updateAvailableRoles();
      },
    });
  }

  updateAvailableRoles() {
    const currentRoleIds = new Set(this.user()?.roles.map(r => r.id) || []);
    this.availableRoles.set(this.allRoles().filter(r => !currentRoleIds.has(r.id)));
  }

  assignRole() {
    if (!this.selectedRoleId || !this.user()) return;
    this.assigning.set(true);
    this.api.assignRoles(this.user()!.id, [this.selectedRoleId]).subscribe({
      next: (updated) => {
        this.user.set(updated);
        this.selectedRoleId = null;
        this.assigning.set(false);
        this.updateAvailableRoles();
        this.snackBar.open('Role assigned successfully.', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.assigning.set(false);
        this.snackBar.open(`Failed to assign role: ${err.error?.message || err.message}`, 'Close', { duration: 5000 });
      },
    });
  }

  revokeRole(role: Role) {
    if (!this.user()) return;
    this.revoking.set(true);
    this.api.revokeRole(this.user()!.id, role.id).subscribe({
      next: () => {
        const updated = { ...this.user()!, roles: this.user()!.roles.filter(r => r.id !== role.id) };
        this.user.set(updated);
        this.revoking.set(false);
        this.updateAvailableRoles();
        this.snackBar.open(`Role "${role.roleName}" revoked.`, 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.revoking.set(false);
        this.snackBar.open(`Failed to revoke role: ${err.error?.message || err.message}`, 'Close', { duration: 5000 });
      },
    });
  }
}
