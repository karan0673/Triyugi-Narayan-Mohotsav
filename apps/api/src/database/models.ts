import type { Model, Types } from 'mongoose';
import { Session, User, Wedding } from '@triyugi/db';
import type { Language, Permissions, Role } from '@triyugi/shared';

/** Plain shapes of the documents this API reads, so services stay simply typed. */
export interface UserRecord {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  role: Role;
  permissions?: Permissions;
  status: 'invited' | 'active' | 'disabled';
  language?: Language;
  lastLoginAt?: Date;
}

export interface SessionRecord {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  refreshTokenHash: string;
  prevRefreshTokenHash?: string;
  rotatedAt?: Date;
  persistent: boolean;
  userAgent?: string;
  ip?: string;
  expiresAt: Date;
  revokedAt?: Date | null;
}

export const Users = User as unknown as Model<UserRecord>;
export const Sessions = Session as unknown as Model<SessionRecord>;
export const Weddings = Wedding as unknown as Model<Record<string, unknown>>;
