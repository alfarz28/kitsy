import { describe, expect, it } from 'vitest';
import { authorizationUrl, base64Url, buildFlowSteps, generateFlowSecrets } from './flow';

const base = { scopes: 'openid email profile', state: 'STATE', verifier: 'VERIFIER', challenge: 'CHALLENGE' };

describe('oauth flow', () => {
  it('has five steps in order', () => {
    expect(buildFlowSteps({ ...base, pkce: true }).map((s) => s.id)).toEqual(['click', 'generate', 'redirect', 'callback', 'session']);
  });

  it('adds S256 PKCE parameters only when enabled', () => {
    const on = new URL(authorizationUrl({ ...base, pkce: true }));
    expect(on.searchParams.get('code_challenge')).toBe('CHALLENGE');
    expect(on.searchParams.get('code_challenge_method')).toBe('S256');
    expect(on.searchParams.get('state')).toBe('STATE');
    const off = new URL(authorizationUrl({ ...base, pkce: false }));
    expect(off.searchParams.has('code_challenge')).toBe(false);
    expect(buildFlowSteps({ ...base, pkce: false }).some((s) => s.payload.includes('VERIFIER'))).toBe(false);
  });

  it('omits profile claims without the profile scope', () => {
    const callback = buildFlowSteps({ ...base, pkce: true, scopes: 'openid email' })[3];
    expect(callback.payload).not.toContain('"name"');
  });

  it('matches the RFC 7636 S256 test vector', async () => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'));
    expect(base64Url(new Uint8Array(digest))).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
    const secrets = await generateFlowSecrets();
    expect(secrets.state).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});
