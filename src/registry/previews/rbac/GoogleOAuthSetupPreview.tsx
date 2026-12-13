import type { PreviewProps } from '../../types';
import { OAuthFlowStepper } from '@/features/oauth/OAuthFlowStepper';
import { SCOPE_OPTIONS } from '@/features/oauth/flow';
import { bool, str } from '../kit';

export function GoogleOAuthSetupPreview({ values }: PreviewProps) {
  const raw = str(values, 'scopes', 'openid email profile');
  const scopes = SCOPE_OPTIONS.some((o) => o.value === raw) ? raw : 'openid email profile';
  const pkce = bool(values, 'pkce');
  return <OAuthFlowStepper key={`${pkce}-${scopes}`} pkce={pkce} scopes={scopes} />;
}
