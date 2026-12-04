import { SetMetadata } from '@nestjs/common';

export const REQUIRE_CSRF_KEY = 'requireCsrf';

/** Public routes skip the CSRF check by default. Use this on public routes that rely on cookies. */
export const RequireCsrf = () => SetMetadata(REQUIRE_CSRF_KEY, true);
