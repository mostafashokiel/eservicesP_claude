import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

export interface SidebarNavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'eservices-sidebar',
  standalone: true,
  imports: [RouterModule, MatSidenavModule, MatListModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-sidenav-container class="sidebar-container">
      <mat-sidenav [opened]="opened()" [mode]="mode()" class="sidebar">
        <mat-nav-list>
          @for (item of navItems(); track item.route) {
            <a mat-list-item [routerLink]="item.route" routerLinkActive="active-link">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content class="content">
        <ng-content></ng-content>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidebar-container {
      height: 100%;
    }
    .sidebar {
      width: 250px;
    }
    .content {
      padding: 1rem;
    }
    .active-link {
      background-color: rgba(63, 81, 181, 0.08);
    }
    :host-context([dir="rtl"]) .sidebar {
      /* RTL support: sidenav position handled by Angular Material */
    }
  `],
})
export class SidebarComponent {
  navItems = input.required<SidebarNavItem[]>();
  opened = input<boolean>(true);
  mode = input<'over' | 'push' | 'side'>('side');
  navItemClicked = output<SidebarNavItem>();
}
