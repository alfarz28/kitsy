import { Badge, type Tone } from '@/components/ui/badge';

export type DeploymentState = 'queued' | 'building' | 'ready' | 'error' | 'canceled';

const STATUS: Record<DeploymentState, { tone: Tone; label: string; live?: boolean }> = {
  queued: { tone: 'neutral', label: 'Queued' },
  building: { tone: 'info', label: 'Building', live: true },
  ready: { tone: 'success', label: 'Ready' },
  error: { tone: 'destructive', label: 'Error' },
  canceled: { tone: 'warning', label: 'Canceled' },
};

/** Server Component: maps a domain state to one badge so status colors stay consistent app-wide. */
export function DeploymentStatus({ state }: { state: DeploymentState }) {
  const s = STATUS[state];
  return (
    <Badge tone={s.tone} dot={s.live ? 'live' : true} role="status">
      {s.label}
    </Badge>
  );
}
