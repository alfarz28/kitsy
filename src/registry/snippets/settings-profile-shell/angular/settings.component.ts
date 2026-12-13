import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

type Section = 'profile' | 'security' | 'danger-zone';
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'danger-zone', label: 'Danger zone' },
];

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="settings">
      <nav aria-label="Settings" class="side">
        @for (s of sections; track s.id) {
          <a [routerLink]="[]" [queryParams]="{ tab: s.id }" [class.active]="section() === s.id" [class.danger]="s.id === 'danger-zone'" [attr.aria-current]="section() === s.id ? 'page' : null">{{ s.label }}</a>
        }
      </nav>
      <main id="main">
        @switch (section()) {
          @case ('profile') {
            <form class="panel" (ngSubmit)="save()">
              <h1>Profile</h1>
              <label for="name">Display name</label>
              <input id="name" name="name" [(ngModel)]="name" />
              <div class="row">
                <button type="submit" class="primary" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Save changes' }}</button>
                <span role="status">{{ saved() ? 'Saved.' : '' }}</span>
              </div>
            </form>
          }
          @case ('security') {
            <section class="panel">
              <h1>Security</h1>
              <div class="card">
                <div><p id="tfa" class="strong">Two-factor authentication</p><p class="muted">Require a code at sign in.</p></div>
                <button type="button" role="switch" class="switch" [attr.aria-checked]="twoFactor()" aria-labelledby="tfa" (click)="toggle2fa()"><span></span></button>
              </div>
            </section>
          }
          @case ('danger-zone') {
            <section class="panel danger-panel" aria-labelledby="danger-heading">
              <h1 id="danger-heading">Delete account</h1>
              <p class="muted">This permanently deletes your account and removes you from every workspace.</p>
              <label for="confirm">Type <code>{{ email() }}</code> to confirm</label>
              <input id="confirm" name="confirm" autocomplete="off" [(ngModel)]="confirmText" />
              <button type="button" class="destructive" [disabled]="confirmText.trim().toLowerCase() !== email().toLowerCase()" (click)="remove()">Delete my account</button>
            </section>
          }
        }
      </main>
    </div>
  `,
  styles: [`
    .settings { display: grid; gap: 2rem; max-width: 64rem; margin: 0 auto; padding: 2.5rem 1rem; }
    .side { display: flex; gap: .25rem; overflow-x: auto; }
    .side a { padding: .5rem .75rem; border-radius: .375rem; color: #52525b; font-size: .875rem; text-decoration: none; white-space: nowrap; }
    .side a.active { background: #f4f4f5; color: #09090b; font-weight: 500; }
    .side a.danger { color: #dc2626; }
    .panel { display: grid; gap: .5rem; max-width: 32rem; }
    h1 { margin: 0 0 .75rem; font-size: 1.25rem; }
    input { height: 2.5rem; padding: 0 .75rem; border: 1px solid #e4e4e7; border-radius: .375rem; font: inherit; }
    .row { display: flex; align-items: center; gap: .75rem; margin-top: .75rem; }
    .primary, .destructive { height: 2.25rem; padding: 0 1rem; border: 0; border-radius: .375rem; color: #fff; cursor: pointer; }
    .primary { background: #18181b; } .destructive { justify-self: start; background: #dc2626; }
    button:disabled { opacity: .5; cursor: not-allowed; }
    .card { display: flex; justify-content: space-between; gap: 1rem; padding: 1rem; border: 1px solid #e4e4e7; border-radius: .5rem; }
    .strong { margin: 0; font-weight: 500; } .muted { margin: 0; color: #71717a; font-size: .875rem; }
    .switch { position: relative; width: 2.75rem; height: 1.5rem; border: 0; border-radius: 999px; background: #e4e4e7; cursor: pointer; }
    .switch[aria-checked='true'] { background: #18181b; }
    .switch span { position: absolute; top: 2px; left: 2px; width: 1.25rem; height: 1.25rem; border-radius: 999px; background: #fff; }
    .switch[aria-checked='true'] span { left: calc(100% - 1.25rem - 2px); }
    .danger-panel { padding: 1.25rem; border: 1px solid #fecaca; border-radius: .5rem; }
    @media (min-width: 768px) { .settings { grid-template-columns: 12rem 1fr; } .side { flex-direction: column; } }
  `],
})
export class SettingsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly email = input.required<string>();
  readonly initialName = input('');
  readonly sections = SECTIONS;
  readonly section = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((q) => (SECTIONS.some((s) => s.id === q.get('tab')) ? (q.get('tab') as Section) : 'profile')),
    ),
    { initialValue: 'profile' as Section },
  );

  name = '';
  confirmText = '';
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly twoFactor = signal(false);

  ngOnInit() {
    this.name = this.initialName();
  }

  save() {
    this.saving.set(true);
    this.http.patch('/api/me', { name: this.name.trim() }).subscribe({
      next: () => { this.saving.set(false); this.saved.set(true); },
      error: () => this.saving.set(false),
    });
  }

  toggle2fa() {
    const next = !this.twoFactor();
    this.http.put('/api/me/two-factor', { enabled: next }).subscribe(() => this.twoFactor.set(next));
  }

  remove() {
    this.http.delete('/api/me').subscribe(() => window.location.assign('/goodbye'));
  }
}
