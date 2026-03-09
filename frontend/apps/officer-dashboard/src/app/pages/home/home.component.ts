import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'officer-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="home-container">
      <h1>eServices Officer Dashboard</h1>
      <p>Welcome to the Metadata-Driven eServices Platform</p>
    </div>
  `,
  styles: [`.home-container { padding: 2rem; text-align: center; }`],
})
export class HomeComponent {}
