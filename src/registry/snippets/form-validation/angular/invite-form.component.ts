import { Component, inject, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { InviteSchema, type Invite } from './invite-schema';
import { zodValidator } from './zod.validator';

@Component({
  selector: 'app-invite-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" class="form" novalidate>
      <label for="email">Email</label>
      <input id="email" type="email" formControlName="email" [attr.aria-invalid]="show('email')" aria-describedby="email-error" />
      @if (show('email')) { <p id="email-error" class="error">{{ form.controls.email.errors?.['zod'] }}</p> }

      <label for="role">Role</label>
      <select id="role" formControlName="role">
        <option value="admin">Admin</option>
        <option value="member">Member</option>
        <option value="viewer">Viewer</option>
      </select>

      <label for="seats">Seats</label>
      <input id="seats" type="number" formControlName="seats" [attr.aria-invalid]="show('seats')" aria-describedby="seats-error" />
      @if (show('seats')) { <p id="seats-error" class="error">{{ form.controls.seats.errors?.['zod'] }}</p> }

      <button type="submit">Send invite</button>
    </form>
  `,
  styles: [`
    .form { display: grid; gap: .5rem; max-width: 28rem; }
    label { margin-top: .5rem; font-size: .875rem; font-weight: 500; }
    input, select { height: 2.5rem; padding: 0 .75rem; border: 1px solid #e4e4e7; border-radius: .375rem; font: inherit; }
    [aria-invalid='true'] { border-color: #dc2626; }
    .error { margin: 0; color: #b91c1c; font-size: .75rem; }
    button { height: 2.75rem; margin-top: .75rem; border: 0; border-radius: .375rem; background: #18181b; color: #fff; cursor: pointer; }
  `],
})
export class InviteFormComponent {
  readonly invite = output<Invite>();
  readonly form = inject(NonNullableFormBuilder).group(
    { email: [''], role: ['member'], seats: ['1'], message: [''] },
    { validators: zodValidator(InviteSchema) },
  );

  show(name: 'email' | 'seats') {
    const c = this.form.controls[name];
    return !!c.errors?.['zod'] && (c.touched || c.dirty);
  }

  submit() {
    this.form.markAllAsTouched();
    const parsed = InviteSchema.safeParse(this.form.getRawValue());
    if (parsed.success) this.invite.emit(parsed.data);
  }
}
