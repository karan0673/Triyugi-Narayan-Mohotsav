import type { AuthUserDto } from '@triyugi/shared';
import { api } from './api';

/** Current user. On a 401 the api() helper first tries a silent refresh, then throws. */
export async function fetchMe(): Promise<AuthUserDto> {
  const res = await api<{ user: AuthUserDto }>('/auth/me');
  return res.user;
}
