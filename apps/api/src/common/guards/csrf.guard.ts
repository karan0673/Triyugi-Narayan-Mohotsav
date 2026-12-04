import { timingSafeEqual } from 'node:crypto';
import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CSRF_COOKIE, CSRF_HEADER } from '../../modules/auth/auth.constants';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_CSRF_KEY } from '../decorators/require-csrf.decorator';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function sameValue(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Double-submit check: the X-CSRF-Token header must equal the csrf_token cookie. */
@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (SAFE_METHODS.has(req.method)) return true;

    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets);
    const requireCsrf = this.reflector.getAllAndOverride<boolean>(REQUIRE_CSRF_KEY, targets);
    if (isPublic && !requireCsrf) return true;

    const cookie: unknown = req.cookies?.[CSRF_COOKIE];
    const header: unknown = req.headers[CSRF_HEADER];
    if (typeof cookie !== 'string' || typeof header !== 'string' || !sameValue(cookie, header)) {
      throw new ForbiddenException({
        code: 'CSRF_INVALID',
        message: 'Security check failed. Please refresh the page and try again.',
      });
    }
    return true;
  }
}
