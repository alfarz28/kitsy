import { Component, inject } from '@angular/core';
import { ThemeService, type ThemePreference } from './theme.service';

@Component({
  selector: 'app-theme-switch',
  standalone: true,
  template: `
    <div role="radiogroup" aria-label="Theme" class="switch">
      @for (o of options; track o.value) {
        <button type="button" role="radio" [attr.aria-checked]="theme.preference() === o.value" (click)="theme.set(o.value)">{{ o.label }}</button>
      }
    </div>
  `,
  styles: [`
    .switch { display: inline-flex; gap: .25rem; padding: .25rem; border: 1px solid var(--border); border-radius: .5rem; }
    button { padding: .375rem .75rem; border: 0; border-radius: .375rem; background: none; color: var(--muted); cursor: pointer; }
    button[aria-checked='true'] { background: var(--bg); color: var(--fg); }
  `],
})
export class ThemeSwitchComponent {
  readonly theme = inject(ThemeService);
  readonly options: { value: ThemePreference; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
  ];
}
