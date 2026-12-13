import { InviteSchema, type Invite } from './invite-schema';
import { useZodForm } from './use-zod-form';

export function InviteForm({ onInvite }: { onInvite: (data: Invite) => Promise<void> }) {
  const { errors, field, handleSubmit } = useZodForm(InviteSchema, { email: '', role: 'member', seats: '1', message: '' });
  const input = 'h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm aria-[invalid=true]:border-red-500 dark:border-zinc-800';
  const err = (name: keyof typeof errors) =>
    errors[name] ? <p id={`${String(name)}-error`} className="text-xs text-red-600">{errors[name]}</p> : null;

  return (
    <form onSubmit={handleSubmit(onInvite)} noValidate className="grid max-w-md gap-4">
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input type="email" autoComplete="off" className={input} {...field('email')} />
        {err('email')}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <label htmlFor="role" className="text-sm font-medium">Role</label>
          <select className={input} {...field('role')}>
            <option value="admin">Admin</option>
            <option value="member">Member</option>
            <option value="viewer">Viewer</option>
          </select>
          {err('role')}
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="seats" className="text-sm font-medium">Seats</label>
          <input type="number" inputMode="numeric" min={1} max={50} className={input} {...field('seats')} />
          {err('seats')}
        </div>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="message" className="text-sm font-medium">Message <span className="font-normal text-zinc-500">(optional)</span></label>
        <textarea rows={3} className={`${input} h-auto py-2`} {...field('message')} />
        {err('message')}
      </div>
      <button type="submit" className="h-10 rounded-md bg-zinc-900 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900">Send invite</button>
    </form>
  );
}
