import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

export type CaseStatus = 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'RETURNED' | 'CANCELLED';

const STATUS_CONFIG: Record<CaseStatus, { label: string; cssClass: string }> = {
  DRAFT: { label: 'Draft', cssClass: 'badge-draft' },
  SUBMITTED: { label: 'Submitted', cssClass: 'badge-submitted' },
  IN_REVIEW: { label: 'In Review', cssClass: 'badge-in-review' },
  APPROVED: { label: 'Approved', cssClass: 'badge-approved' },
  REJECTED: { label: 'Rejected', cssClass: 'badge-rejected' },
  RETURNED: { label: 'Returned', cssClass: 'badge-returned' },
  CANCELLED: { label: 'Cancelled', cssClass: 'badge-cancelled' },
};

@Component({
  selector: 'eservices-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="status-badge" [class]="badgeConfig().cssClass">
      {{ badgeConfig().label }}
    </span>
  `,
  styles: [`
    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-draft { background-color: #e0e0e0; color: #616161; }
    .badge-submitted { background-color: #e3f2fd; color: #1565c0; }
    .badge-in-review { background-color: #fff3e0; color: #e65100; }
    .badge-approved { background-color: #e8f5e9; color: #2e7d32; }
    .badge-rejected { background-color: #ffebee; color: #c62828; }
    .badge-returned { background-color: #fce4ec; color: #ad1457; }
    .badge-cancelled { background-color: #f5f5f5; color: #9e9e9e; }
  `],
})
export class StatusBadgeComponent {
  status = input.required<CaseStatus>();

  badgeConfig = computed(() => {
    return STATUS_CONFIG[this.status()] ?? { label: this.status(), cssClass: '' };
  });
}
