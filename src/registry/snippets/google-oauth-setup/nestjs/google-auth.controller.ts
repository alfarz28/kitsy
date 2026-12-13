import { Controller, Get, Logger, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { GoogleAuthService } from './google-auth.service';
import { SESSION_COOKIE, flowCookieOptions, sessionCookieOptions } from './lib/session';

const APP_URL = process.env.APP_URL ?? 'http://localhost:5173';

@Controller('auth/google')
export class GoogleAuthController {
  private readonly logger = new Logger(GoogleAuthController.name);

  constructor(private readonly google: GoogleAuthService) {}

  @Get()
  async start(@Res() res: Response): Promise<void> {
    const { url, state, verifier } = await this.google.start();
    res.cookie('g_state', state, flowCookieOptions);
    res.cookie('g_verifier', verifier, flowCookieOptions);
    res.redirect(url);
  }

  @Get('callback')
  async callback(@Query('code') code: string | undefined, @Query('state') state: string | undefined, @Query('error') error: string | undefined, @Req() req: Request, @Res() res: Response): Promise<void> {
    const expectedState = req.cookies?.g_state as string | undefined;
    const verifier = req.cookies?.g_verifier as string | undefined;
    res.clearCookie('g_state', { path: '/' });
    res.clearCookie('g_verifier', { path: '/' });

    if (error) return res.redirect(`${APP_URL}/auth/callback?error=${encodeURIComponent(error)}`);
    try {
      const token = await this.google.complete({ code, state, expectedState, verifier });
      res.cookie(SESSION_COOKIE, token, sessionCookieOptions);
      res.redirect(APP_URL);
    } catch (err) {
      this.logger.warn(`Google sign-in failed: ${String(err)}`);
      res.redirect(`${APP_URL}/auth/callback?error=sign_in_failed`);
    }
  }
}
