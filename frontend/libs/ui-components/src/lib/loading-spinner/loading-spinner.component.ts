import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'eservices-loading-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="spinner-container">
      <mat-spinner [diameter]="diameter()" [color]="color()"></mat-spinner>
      @if (message()) {
        <p class="spinner-message">{{ message() }}</p>
      }
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .spinner-message {
      margin-block-start: 1rem;
      color: #757575;
      font-size: 0.875rem;
    }
  `],
})
export class LoadingSpinnerComponent {
  diameter = input<number>(48);
  color = input<'primary' | 'accent' | 'warn'>('primary');
  message = input<string>('');
}
