import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { PaymentApiService, PaymentTransaction, InitiatePaymentRequest } from '../../services/payment-api.service';

@Component({
  selector: 'citizen-payments',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatTableModule, MatChipsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, FormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="page-title">Payments</h1>

    <!-- Initiate Payment Form -->
    <mat-card class="initiate-card">
      <mat-card-header><mat-card-title>Initiate New Payment</mat-card-title></mat-card-header>
      <mat-card-content>
        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Case ID</mat-label>
            <input matInput [(ngModel)]="newPayment.caseId" placeholder="Enter case UUID">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Amount (AED)</mat-label>
            <input matInput type="number" [(ngModel)]="amountMajor" placeholder="500.00">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Your Name</mat-label>
            <input matInput [(ngModel)]="newPayment.payerName">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Your Email</mat-label>
            <input matInput [(ngModel)]="newPayment.payerEmail">
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <input matInput [(ngModel)]="newPayment.description" placeholder="Service fee">
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="initiatePayment()" [disabled]="initiating()">
          <mat-icon>payment</mat-icon> Initiate Payment
        </button>
      </mat-card-content>
    </mat-card>

    <!-- Redirect info after initiation -->
    @if (lastInitiated()) {
      <mat-card class="redirect-card">
        <mat-card-content>
          <div class="redirect-info">
            <mat-icon color="primary">launch</mat-icon>
            <div>
              <strong>Payment Initiated: {{ lastInitiated()!.referenceNumber }}</strong>
              <p>Gateway redirect: <a [href]="lastInitiated()!.gatewayRedirectUrl" target="_blank">{{ lastInitiated()!.gatewayRedirectUrl }}</a></p>
              <p>Amount: {{ lastInitiated()!.amountMajor }} {{ lastInitiated()!.currency }}</p>
              <button mat-stroked-button color="accent" (click)="simulatePayment(lastInitiated()!)">
                <mat-icon>check_circle</mat-icon> Simulate Successful Payment
              </button>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    }

    <!-- Payment History -->
    <mat-card>
      <mat-card-header>
        <mat-card-title>Payment History</mat-card-title>
        <span class="spacer"></span>
        <button mat-icon-button (click)="loadPayments()" matTooltip="Refresh">
          <mat-icon>refresh</mat-icon>
        </button>
      </mat-card-header>
      <mat-card-content>
        @if (loading()) {
          <div class="loading"><mat-spinner diameter="40" /></div>
        } @else if (payments().length === 0) {
          <p class="empty-text">No payments found.</p>
        } @else {
          <table mat-table [dataSource]="payments()" class="payment-table">
            <ng-container matColumnDef="referenceNumber">
              <th mat-header-cell *matHeaderCellDef>Reference</th>
              <td mat-cell *matCellDef="let p">{{ p.referenceNumber }}</td>
            </ng-container>
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Amount</th>
              <td mat-cell *matCellDef="let p">{{ p.amountMajor | number:'1.2-2' }} {{ p.currency }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let p">
                <span class="status-chip" [class]="p.status.toLowerCase()">{{ p.status }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="method">
              <th mat-header-cell *matHeaderCellDef>Method</th>
              <td mat-cell *matCellDef="let p">{{ p.paymentMethod || '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let p">{{ p.completedAt ? (p.completedAt | date:'medium') : (p.initiatedAt | date:'medium') }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-title { color: #00695c; margin: 0 0 16px; }
    .initiate-card { margin-bottom: 16px; }
    .form-row { display: flex; gap: 12px; flex-wrap: wrap; }
    .form-row mat-form-field { flex: 1; min-width: 200px; }
    .full-width { width: 100%; }
    .redirect-card { margin-bottom: 16px; border-inline-start: 4px solid #1565c0; }
    .redirect-info { display: flex; gap: 12px; align-items: flex-start; }
    .redirect-info p { margin: 4px 0; font-size: 0.9rem; }
    .redirect-info a { color: #1565c0; }
    .spacer { flex: 1; }
    .loading { display: flex; justify-content: center; padding: 2rem; }
    .empty-text { text-align: center; color: #999; padding: 2rem; }
    .payment-table { width: 100%; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .status-chip.initiated { background: #f3e5f5; color: #6a1b9a; }
    .status-chip.pending { background: #fff3e0; color: #e65100; }
    .status-chip.completed { background: #e8f5e9; color: #2e7d32; }
    .status-chip.failed { background: #fce4ec; color: #c62828; }
    .status-chip.refunded { background: #e3f2fd; color: #1565c0; }
    mat-card { margin-bottom: 12px; }
    mat-card-header { display: flex; align-items: center; }
  `],
})
export class PaymentsComponent implements OnInit {
  private readonly api = inject(PaymentApiService);
  readonly router = inject(Router);

  payments = signal<PaymentTransaction[]>([]);
  loading = signal(false);
  initiating = signal(false);
  lastInitiated = signal<PaymentTransaction | null>(null);

  newPayment: Partial<InitiatePaymentRequest> = {
    caseId: '',
    payerName: 'Test Citizen',
    payerEmail: 'citizen@example.com',
    description: 'Service fee',
  };
  amountMajor = 500;

  displayedColumns = ['referenceNumber', 'amount', 'status', 'method', 'date'];

  ngOnInit() {
    this.loadPayments();
  }

  loadPayments() {
    if (!this.newPayment.caseId) return;
    this.loading.set(true);
    this.api.listByCase(this.newPayment.caseId).subscribe({
      next: (page) => { this.payments.set(page.content); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  initiatePayment() {
    if (!this.newPayment.caseId || !this.amountMajor) return;
    this.initiating.set(true);
    const request: InitiatePaymentRequest = {
      caseId: this.newPayment.caseId!,
      amountFils: Math.round(this.amountMajor * 100),
      currency: 'AED',
      payerName: this.newPayment.payerName,
      payerEmail: this.newPayment.payerEmail,
      description: this.newPayment.description,
    };
    this.api.initiatePayment(request).subscribe({
      next: (txn) => {
        this.lastInitiated.set(txn);
        this.initiating.set(false);
        this.loadPayments();
      },
      error: () => this.initiating.set(false),
    });
  }

  simulatePayment(txn: PaymentTransaction) {
    if (!txn.gatewayTransactionId) return;
    this.api.simulateCallback(txn.referenceNumber, txn.gatewayTransactionId).subscribe({
      next: (completed) => {
        this.lastInitiated.set(null);
        this.loadPayments();
      },
    });
  }
}
