import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { IamApiService } from '../../services/iam-api.service';
import { UserProfile, CreateUserRequest } from '../../models/iam.models';

@Component({
  selector: 'officer-users',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatTableModule, MatPaginatorModule, MatChipsModule,
    MatFormFieldModule, MatInputModule, MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="page-title">User Management</h1>

    <!-- Create User Form -->
    @if (showCreateForm()) {
      <mat-card class="create-card">
        <mat-card-header><mat-card-title>Create New User</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="form-row">
            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput [(ngModel)]="newUser.email" placeholder="user@example.com" type="email">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Display Name</mat-label>
              <input matInput [(ngModel)]="newUser.displayName" placeholder="John Doe">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Phone</mat-label>
              <input matInput [(ngModel)]="newUser.phone" placeholder="+971501234567">
            </mat-form-field>
          </div>
          <div class="form-actions">
            <button mat-raised-button color="primary" (click)="createUser()" [disabled]="creating()">
              <mat-icon>person_add</mat-icon> Create
            </button>
            <button mat-button (click)="showCreateForm.set(false)">Cancel</button>
          </div>
        </mat-card-content>
      </mat-card>
    } @else {
      <div class="toolbar-row">
        <button mat-raised-button color="primary" (click)="showCreateForm.set(true)">
          <mat-icon>person_add</mat-icon> Create User
        </button>
        <span class="spacer"></span>
        <button mat-icon-button (click)="loadUsers()">
          <mat-icon>refresh</mat-icon>
        </button>
      </div>
    }

    <!-- Users Table -->
    <mat-card>
      <mat-card-content>
        @if (loading()) {
          <div class="loading"><mat-spinner diameter="40" /></div>
        } @else if (users().length === 0) {
          <p class="empty-text">No users found. Create the first user above.</p>
        } @else {
          <table mat-table [dataSource]="users()" class="users-table">
            <ng-container matColumnDef="displayName">
              <th mat-header-cell *matHeaderCellDef>Display Name</th>
              <td mat-cell *matCellDef="let u">{{ u.displayName }}</td>
            </ng-container>
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let u">{{ u.email }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let u">
                <span class="status-chip" [class]="u.status.toLowerCase()">{{ u.status }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="roles">
              <th mat-header-cell *matHeaderCellDef>Roles</th>
              <td mat-cell *matCellDef="let u">
                <div class="role-chips">
                  @for (role of u.roles; track role.id) {
                    <span class="role-chip" [class]="role.roleName.toLowerCase()">{{ role.roleName }}</span>
                  }
                  @if (u.roles.length === 0) {
                    <span class="no-roles">No roles</span>
                  }
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let u">
                <button mat-icon-button color="primary" (click)="viewUser(u); $event.stopPropagation()">
                  <mat-icon>visibility</mat-icon>
                </button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
                class="clickable-row" (click)="viewUser(row)"></tr>
          </table>

          <mat-paginator
            [length]="totalElements()"
            [pageSize]="pageSize"
            [pageIndex]="pageIndex()"
            [pageSizeOptions]="[10, 20, 50]"
            (page)="onPage($event)"
            showFirstLastButtons>
          </mat-paginator>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-title { color: #1a237e; margin: 0 0 24px; }
    .create-card { margin-bottom: 16px; }
    .form-row { display: flex; gap: 12px; flex-wrap: wrap; }
    .form-row mat-form-field { flex: 1; min-width: 200px; }
    .form-actions { display: flex; gap: 8px; margin-top: 8px; }
    .toolbar-row { display: flex; align-items: center; margin-bottom: 16px; }
    .spacer { flex: 1; }
    .loading { display: flex; justify-content: center; padding: 2rem; }
    .empty-text { text-align: center; color: #999; padding: 2rem; }
    .users-table { width: 100%; }
    .clickable-row { cursor: pointer; }
    .clickable-row:hover { background: rgba(26, 35, 126, 0.04); }
    .status-chip {
      padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;
    }
    .status-chip.active { background: #e8f5e9; color: #2e7d32; }
    .status-chip.inactive { background: #fce4ec; color: #c62828; }
    .status-chip.suspended { background: #fff3e0; color: #e65100; }
    .role-chips { display: flex; gap: 4px; flex-wrap: wrap; }
    .role-chip {
      padding: 2px 8px; border-radius: 10px; font-size: 0.7rem;
      font-weight: 600; text-transform: uppercase;
    }
    .role-chip.citizen { background: #e8f5e9; color: #2e7d32; }
    .role-chip.officer { background: #e3f2fd; color: #1565c0; }
    .role-chip.supervisor { background: #fff3e0; color: #e65100; }
    .role-chip.admin { background: #f3e5f5; color: #6a1b9a; }
    .role-chip.super_admin { background: #fce4ec; color: #c62828; }
    .no-roles { font-size: 0.8rem; color: #999; font-style: italic; }
  `],
})
export class UsersComponent implements OnInit {
  private readonly api = inject(IamApiService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  users = signal<UserProfile[]>([]);
  loading = signal(true);
  creating = signal(false);
  showCreateForm = signal(false);
  totalElements = signal(0);
  pageIndex = signal(0);
  pageSize = 20;

  newUser: CreateUserRequest = { email: '', displayName: '', phone: '' };

  displayedColumns = ['displayName', 'email', 'status', 'roles', 'actions'];

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.api.listUsers(this.pageIndex(), this.pageSize).subscribe({
      next: (page) => {
        this.users.set(page.content);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Failed to load users. Is the IAM service running on port 8086?', 'Close', { duration: 5000 });
      },
    });
  }

  createUser() {
    if (!this.newUser.email || !this.newUser.displayName) {
      this.snackBar.open('Email and Display Name are required.', 'Close', { duration: 3000 });
      return;
    }
    this.creating.set(true);
    this.api.createUser(this.newUser).subscribe({
      next: (user) => {
        this.creating.set(false);
        this.showCreateForm.set(false);
        this.newUser = { email: '', displayName: '', phone: '' };
        this.snackBar.open(`User "${user.displayName}" created successfully.`, 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: (err) => {
        this.creating.set(false);
        this.snackBar.open(`Failed to create user: ${err.error?.message || err.message}`, 'Close', { duration: 5000 });
      },
    });
  }

  viewUser(user: UserProfile) {
    this.router.navigate(['/users', user.id]);
  }

  onPage(event: PageEvent) {
    this.pageIndex.set(event.pageIndex);
    this.pageSize = event.pageSize;
    this.loadUsers();
  }
}
