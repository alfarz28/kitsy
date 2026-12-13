import { useEffect, useState, type FormEvent } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, PField, PInput, Spinner, str } from '../kit';

type Section = 'profile' | 'security' | 'danger-zone';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'danger-zone', label: 'Danger zone' },
];

const EMAIL = 'jordan@example.com';

function SwitchRow({ id, label, description, checked, onChange }: { id: string; label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-surface p-4">
      <div>
        <p id={id} className="text-sm font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={cn('focus-ring relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-border-strong')}
      >
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-background shadow-sm transition-[left]', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  );
}

export function SettingsProfileShellPreview({ values }: PreviewProps) {
  const controlTab = str(values, 'tab', 'profile') as Section;
  const [section, setSection] = useState<Section>(controlTab);
  const [saved, setSaved] = useState({ name: 'Jordan Lee', bio: '' });
  const [name, setName] = useState(saved.name);
  const [bio, setBio] = useState(saved.bio);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [nameError, setNameError] = useState<string | null>(null);
  const [twoFactor, setTwoFactor] = useState(false);
  const [alerts, setAlerts] = useState(true);
  const [sessions, setSessions] = useState(3);
  const [confirmText, setConfirmText] = useState('');
  const [deleted, setDeleted] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => setSection(controlTab), [controlTab]);

  const dirty = name !== saved.name || bio !== saved.bio;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Enter a display name.');
      return;
    }
    setNameError(null);
    setSaveState('saving');
    window.setTimeout(() => {
      setSaved({ name: name.trim(), bio });
      setName(name.trim());
      setSaveState('saved');
    }, 700);
  };

  const matches = confirmText.trim().toLowerCase() === EMAIL;

  return (
    <div className="h-full min-h-[520px] w-full overflow-auto bg-background text-foreground scrollbar-thin">
      <div className="mx-auto grid max-w-4xl gap-6 px-5 py-8 @2xl:grid-cols-[11rem_1fr]">
        <nav aria-label="Settings (preview)" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 @2xl:flex-col @2xl:pb-0">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              aria-current={section === s.id ? 'page' : undefined}
              className={cn(
                'focus-ring whitespace-nowrap rounded-md px-3 py-2 text-left text-sm',
                section === s.id ? 'bg-muted font-medium' : 'hover:bg-surface-subtle',
                s.id === 'danger-zone' ? 'text-danger' : section === s.id ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <main className="min-w-0">
          {section === 'profile' && (
            <form onSubmit={save} noValidate className="max-w-lg space-y-5 animate-fade-in">
              <h1 className="text-xl font-semibold tracking-tight">Profile</h1>
              <PField label="Display name" htmlFor="st-name" error={nameError}>
                <PInput id="st-name" value={name} onChange={(e) => { setName(e.target.value); setSaveState('idle'); }} invalid={!!nameError} />
              </PField>
              <PField label="Email" htmlFor="st-email" hint="Contact support to change your sign-in email.">
                <PInput id="st-email" value={EMAIL} readOnly className="text-muted-foreground" />
              </PField>
              <div className="grid gap-1.5">
                <label htmlFor="st-bio" className="text-sm font-medium">Bio</label>
                <textarea
                  id="st-bio"
                  rows={3}
                  maxLength={160}
                  value={bio}
                  onChange={(e) => { setBio(e.target.value); setSaveState('idle'); }}
                  className="focus-ring rounded-md border border-border bg-surface px-3 py-2 text-sm"
                />
                <p className="text-right text-xs tabular-nums text-muted-foreground">{bio.length}/160</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <PButton type="submit" disabled={!dirty || saveState === 'saving'}>
                  {saveState === 'saving' && <Spinner />}
                  {saveState === 'saving' ? 'Saving...' : 'Save changes'}
                </PButton>
                {dirty && saveState !== 'saving' && (
                  <PButton variant="ghost" onClick={() => { setName(saved.name); setBio(saved.bio); setNameError(null); }}>Discard</PButton>
                )}
                <span role="status" className="text-sm text-muted-foreground">{saveState === 'saved' && !dirty ? 'Saved.' : dirty ? 'Unsaved changes' : ''}</span>
              </div>
            </form>
          )}

          {section === 'security' && (
            <section className="max-w-lg space-y-4 animate-fade-in">
              <h1 className="text-xl font-semibold tracking-tight">Security</h1>
              <SwitchRow id="st-2fa" label="Two-factor authentication" description="Require a code from an authenticator app at sign in." checked={twoFactor} onChange={setTwoFactor} />
              <SwitchRow id="st-alerts" label="Sign-in alerts" description="Email me when a new device signs in." checked={alerts} onChange={setAlerts} />
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4">
                <div>
                  <p className="text-sm font-medium">Active sessions</p>
                  <p className="text-sm text-muted-foreground">{sessions === 1 ? 'Only this device is signed in.' : `${sessions} devices are signed in, including this one.`}</p>
                </div>
                <PButton variant="outline" size="sm" disabled={sessions === 1} onClick={() => setSessions(1)}>Sign out others</PButton>
              </div>
            </section>
          )}

          {section === 'danger-zone' && (
            <section aria-labelledby="st-danger" className="max-w-lg rounded-lg border border-danger/40 p-5 animate-fade-in">
              {deleted ? (
                <div role="status">
                  <h1 id="st-danger" className="text-xl font-semibold tracking-tight">Account deleted</h1>
                  <p className="mt-2 text-sm text-muted-foreground">Preview only: nothing was removed.</p>
                  <PButton variant="outline" className="mt-4" onClick={() => { setDeleted(false); setConfirmText(''); }}>Reset preview</PButton>
                </div>
              ) : (
                <>
                  <h1 id="st-danger" className="text-xl font-semibold tracking-tight">Delete account</h1>
                  <p className="mt-2 text-sm text-muted-foreground">This permanently deletes your account and removes you from every workspace. Workspaces you own must be transferred first.</p>
                  <label htmlFor="st-confirm" className="mt-5 block text-sm font-medium">
                    Type <span className="font-mono">{EMAIL}</span> to confirm
                  </label>
                  <PInput id="st-confirm" className="mt-1.5" autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
                  <PButton
                    variant="destructive"
                    className="mt-4"
                    disabled={!matches || deleting}
                    onClick={() => {
                      setDeleting(true);
                      window.setTimeout(() => {
                        setDeleting(false);
                        setDeleted(true);
                      }, 800);
                    }}
                  >
                    {deleting && <Spinner />}
                    {deleting ? 'Deleting...' : 'Delete my account'}
                  </PButton>
                </>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
