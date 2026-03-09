import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'eservices-header',
  standalone: true,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-toolbar color="primary">
      <span>{{ title() }}</span>
      <span class="spacer"></span>
      <button mat-icon-button aria-label="Toggle language">
        <mat-icon>language</mat-icon>
      </button>
    </mat-toolbar>
  `,
  styles: [`.spacer { flex: 1 1 auto; }`],
})
export class HeaderComponent {
  title = input.required<string>();
}
