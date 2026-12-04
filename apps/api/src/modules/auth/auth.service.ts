import { createHash, randomBytes } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { mongoose } from '@triyugi/db';
import { type AuthUserDto, type LoginInput, parseIdentifier } from '@triyugi/shared';
import { type SessionRecord, type UserRecord, Sessions, Users } from '../../database/models';
import { toAuthUser } from '../users/users.service';
import type { IssuedTokens } from './auth.cookies';

interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const randomToken = (bytes = 48) => randomBytes(bytes).toString('base64url');
const DAY_MS = 86_400_000;
const REUSE_GRACE_MS = 15_000;

function invalidCredentials() {
  // One message for every failure, so nobody can learn which emails or numbers exist.
  return new UnauthorizedException({
    code: 'INVALID_CREDENTIALS',
    message: 'Email or mobile number or password is incorrect.',
  });
}

function unauthenticated() {
  return new UnauthorizedException({ code: 'UNAUTHENTICATED', message: 'Please log in again.' });
}

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  /** A throwaway hash, so a wrong email takes about as long as a wrong password. */
  private getDummyHash() {
    this.dummyHash ??= argon2.hash(randomToken(16));
    return this.dummyHash;
  }

  async login(
    input: LoginInput,
    meta: RequestMeta,
  ): Promise<{ user: AuthUserDto; tokens: IssuedTokens }> {
    const parsed = parseIdentifier(input.identifier);
    const user = parsed
      ? await Users.findOne(
          parsed.kind === 'email' ? { email: parsed.value } : { phone: parsed.value },
        ).lean<UserRecord>()
      : null;

    const hash = user?.passwordHash ?? (await this.getDummyHash());
    const passwordOk = await argon2.verify(hash, input.password).catch(() => false);

    if (!user || !passwordOk || user.status !== 'active') throw invalidCredentials();

    await Users.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
    const tokens = await this.createSession(user, Boolean(input.rememberMe), meta);
    return { user: toAuthUser(user), tokens };
  }

  private async createSession(user: UserRecord, rememberMe: boolean, meta: RequestMeta) {
    const days = rememberMe ? this.config.get<number>('REFRESH_TOKEN_TTL_DAYS') ?? 30 : 1;
    const expiresAt = new Date(Date.now() + days * DAY_MS);
    const refreshToken = randomToken();

    await Sessions.create({
      userId: user._id,
      refreshTokenHash: sha256(refreshToken),
      persistent: rememberMe,
      userAgent: meta.userAgent?.slice(0, 255),
      ip: meta.ip,
      expiresAt,
    });

    return this.buildTokens(user, refreshToken, expiresAt, rememberMe);
  }

  private async buildTokens(
    user: UserRecord,
    refreshToken: string,
    expiresAt: Date,
    persistent: boolean,
  ): Promise<IssuedTokens> {
    const ttlMinutes = this.config.get<number>('ACCESS_TOKEN_TTL_MIN') ?? 15;
    const accessToken = await this.jwt.signAsync(
      { sub: String(user._id), role: user.role },
      { secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'), expiresIn: ttlMinutes * 60 },
    );
    return {
      accessToken,
      refreshToken,
      csrfToken: randomToken(24),
      expiresAt,
      persistent,
      accessMaxAgeMs: ttlMinutes * 60_000,
    };
  }

  /** Swaps a valid refresh token for a new one. A reused old token ends the session. */
  async refresh(refreshToken: string | undefined): Promise<IssuedTokens> {
    if (!refreshToken) throw unauthenticated();
    const hash = sha256(refreshToken);
    const now = new Date();

    const session = await Sessions.findOne({
      refreshTokenHash: hash,
      revokedAt: null,
      expiresAt: { $gt: now },
    }).lean<SessionRecord>();

    if (!session) {
      const reused = await Sessions.findOne({ prevRefreshTokenHash: hash, revokedAt: null }).lean<SessionRecord>();
      const justRotated =
        reused?.rotatedAt && now.getTime() - new Date(reused.rotatedAt).getTime() < REUSE_GRACE_MS;
      if (reused && !justRotated) {
        // An old token came back after rotation: treat as theft and end this session.
        await Sessions.updateOne({ _id: reused._id }, { $set: { revokedAt: now } });
      }
      throw unauthenticated();
    }

    const user = await Users.findById(session.userId).lean<UserRecord>();
    if (!user || user.status !== 'active') {
      await Sessions.updateOne({ _id: session._id }, { $set: { revokedAt: now } });
      throw unauthenticated();
    }

    const newRefreshToken = randomToken();
    const rotated = await Sessions.updateOne(
      { _id: session._id, refreshTokenHash: hash },
      { $set: { refreshTokenHash: sha256(newRefreshToken), prevRefreshTokenHash: hash, rotatedAt: now } },
    );
    if (rotated.modifiedCount !== 1) throw unauthenticated();

    return this.buildTokens(user, newRefreshToken, session.expiresAt, session.persistent);
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    await Sessions.updateOne(
      { refreshTokenHash: sha256(refreshToken), revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }

  async logoutAll(userId: string) {
    await Sessions.updateMany(
      { userId: new mongoose.Types.ObjectId(userId), revokedAt: null }, { $set: { revokedAt: new Date() } },
    );
  }

  async me(userId: string): Promise<AuthUserDto> {
    const user = await Users.findById(userId).lean<UserRecord>();
    if (!user || user.status !== 'active') throw unauthenticated();
    return toAuthUser(user);
  }
}
