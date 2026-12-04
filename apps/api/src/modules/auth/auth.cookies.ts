import type { CookieOptions, Response } from 'express';
import { ACCESS_COOKIE, CSRF_COOKIE, REFRESH_COOKIE, REFRESH_COOKIE_PATH } from './auth.constants';

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  csrfToken: string;
  expiresAt: Date;
  persistent: boolean;
  accessMaxAgeMs: number;
}

function base(secure: boolean): CookieOptions {
  return { sameSite: 'lax', secure };
}

export function setAuthCookies(res: Response, t: IssuedTokens, secure: boolean) {
  // Persistent sessions ("keep me signed in") get an expiry date; others end when the browser closes.
  const lifetime: CookieOptions = t.persistent ? { expires: t.expiresAt } : {};

  res.cookie(ACCESS_COOKIE, t.accessToken, {
    ...base(secure), httpOnly: true, path: '/', maxAge: t.accessMaxAgeMs,
  });
  res.cookie(REFRESH_COOKIE, t.refreshToken, {
    ...base(secure), httpOnly: true, path: REFRESH_COOKIE_PATH, ...lifetime,
  });
  // The browser must be able to read this one and echo it in the X-CSRF-Token header.
  res.cookie(CSRF_COOKIE, t.csrfToken, { ...base(secure), httpOnly: false, path: '/', ...lifetime });
}

export function clearAuthCookies(res: Response, secure: boolean) {
  res.clearCookie(ACCESS_COOKIE, { ...base(secure), httpOnly: true, path: '/' });
  res.clearCookie(REFRESH_COOKIE, { ...base(secure), httpOnly: true, path: REFRESH_COOKIE_PATH });
  res.clearCookie(CSRF_COOKIE, { ...base(secure), httpOnly: false, path: '/' });
}
