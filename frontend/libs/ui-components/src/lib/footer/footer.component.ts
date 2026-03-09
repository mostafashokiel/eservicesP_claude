import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'eservices-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="app-footer">
      <span class="copyright">&copy; {{ currentYear }} {{ organizationName() }}. All rights reserved.</span>
    </footer>
  `,
  styles: [`
    .app-footer {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1rem;
      background-color: #f5f5f5;
      border-block-start: 1px solid #e0e0e0;
      font-size: 0.875rem;
      color: #757575;
    }
  `],
})
export class FooterComponent {
  organizationName = input<string>('eServices Platform');
  currentYear = new Date().getFullYear();
}
