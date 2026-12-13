import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SurfacePreset = 'solid' | 'subtle' | 'glass';

/** Relies on the semantic tokens declared in src/styles.css. */
@Component({
  selector: 'app-surface-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"surface-panel surface-panel--" + preset()' },
  template: '<ng-content />',
  styles: `
    :host { display: block; border-radius: 12px; border: 1px solid var(--border); padding: 20px; color: var(--text); }
    :host(.surface-panel--solid) { background: var(--surface); }
    :host(.surface-panel--subtle) { background: var(--surface-subtle); }
    :host(.surface-panel--glass) {
      background: var(--glass-bg);
      border-color: var(--glass-border);
      -webkit-backdrop-filter: saturate(160%) blur(12px);
      backdrop-filter: saturate(160%) blur(12px);
    }
  `,
})
export class SurfacePanelComponent {
  readonly preset = input<SurfacePreset>('solid');
}
