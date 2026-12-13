import { Injectable, UnauthorizedException } from '@nestjs/common';
import { buildAuthUrl, configFromEnv, createPkcePair, exchangeCode, randomToken, safeEqual, verifyIdToken } from './lib/google-oauth';
import { issueSessionToken } from './lib/session';
import { linkGoogleAccount } from './lib/link-google-account';

@Injectable()
export class GoogleAuthService {
  private readonly config = configFromEnv();

  async start(): Promise<{ url: string; state: string; verifier: string }> {
    const state = randomToken();
    const { verifier, challenge } = await createPkcePair();
    return { url: buildAuthUrl(this.config, { state, codeChallenge: challenge }), state, verifier };
  }

  async complete(input: { code?: string; state?: string; expectedState?: string; verifier?: string }): Promise<string> {
    if (!input.code || !input.verifier || !safeEqual(input.state, input.expectedState)) {
      throw new UnauthorizedException('Invalid OAuth state');
    }
    const tokens = await exchangeCode(this.config, input.code, input.verifier);
    const profile = await verifyIdToken(this.config, tokens.id_token);
    const user = await linkGoogleAccount(profile);
    return issueSessionToken(user.id);
  }
}
