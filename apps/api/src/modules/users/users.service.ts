import { Injectable } from '@nestjs/common';
import type { AuthUserDto } from '@triyugi/shared';
import { type UserRecord, Users } from '../../database/models';

export function toAuthUser(u: UserRecord): AuthUserDto {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    permissions: u.permissions ?? {},
    language: u.language ?? 'en',
  };
}

@Injectable()
export class UsersService {
  findById(id: string) {
    return Users.findById(id).lean<UserRecord>();
  }

  findByEmail(email: string) {
    return Users.findOne({ email }).lean<UserRecord>();
  }

  findByPhone(phone: string) {
    return Users.findOne({ phone }).lean<UserRecord>();
  }
}
