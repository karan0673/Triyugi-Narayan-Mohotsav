import {
  type CanActivate, type ExecutionContext, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { type UserRecord, Users } from '../../database/models';
import { ACCESS_COOKIE } from '../../modules/auth/auth.constants';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const token: string | undefined = req.cookies?.[ACCESS_COOKIE];
    if (!token) throw new UnauthorizedException({ code: 'UNAUTHENTICATED', message: 'Please log in.' });

    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });

      // Read role and permissions fresh, so a disabled account or changed permission applies at once.
      const user = await Users.findById(payload.sub).select('role permissions status').lean<UserRecord>();
      if (!user || user.status !== 'active') throw new Error('inactive');

      req.user = { id: String(user._id), role: user.role, permissions: user.permissions ?? {} };
      return true;
    } catch {
      throw new UnauthorizedException({ code: 'UNAUTHENTICATED', message: 'Please log in.' });
    }
  }
}
