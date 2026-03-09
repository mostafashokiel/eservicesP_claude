import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

export interface PageAction {
  label: string;
  icon?: string;
  color?: 'primary' | 'accent' | 'warn';
  id: string;
}

@Component({
  selector: 'eservices-page-header',
  standalone: true,
  imports: [RouterModule, MatIconModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        @for (item of breadcrumbs(); track item.label; let last = $last) {
          @if (item.route && !last) {
            <a [routerLink]="item.route" class="breadcrumb-link">{{ item.label }}</a>
            <mat-icon class="breadcrumb-separator">chevron_right</mat-icon>
          } @else {
            <span class="breadcrumb-current">{{ item.label }}</span>
          }
        }
      </nav>
      <div class="header-row">
        <h1 class="page-title">{{ title() }}</h1>
        <div class="actions">
          @for (action of actions(); track action.id) {
            <button
              mat-flat-button
              [color]="action.color ?? 'primary'"
              (click)="actionClicked.emit(action)"
            >
              @if (action.icon) {
                <mat-icon>{{ action.icon }}</mat-icon>
              }
              {{ action.label }}
            </button>
          }
        </div>
      </div>
      @if (subtitle()) {
        <p class="page-subtitle">{{ subtitle() }}</p>
      }
    </div>
  `,
  styles: [`
    .page-header {
      margin-block-end: 1.5rem;
    }
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin-block-end: 0.5rem;
      font-size: 0.875rem;
    }
    .breadcrumb-link {
      color: #3f51b5;
      text-decoration: none;
    }
    .breadcrumb-link:hover {
      text-decoration: underline;
    }
    .breadcrumb-separator {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #9e9e9e;
    }
    .breadcrumb-current {
      color: #757575;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .page-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 500;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .page-subtitle {
      margin: 0.25rem 0 0;
      color: #757575;
      font-size: 0.875rem;
    }
  `],
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  breadcrumbs = input<BreadcrumbItem[]>([]);
  actions = input<PageAction[]>([]);
  actionClicked = output<PageAction>();
}
