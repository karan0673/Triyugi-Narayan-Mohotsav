'use client';

import Link from 'next/link';
import { useOptionalUser } from '@/lib/auth';

/** "Log in" for visitors, "Go to dashboard" for signed-in people. */
export function AuthLink({ className }: { className?: string }) {
  const user = useOptionalUser();
  return user ? (
    <Link href="/dashboard" className={className}>Go to dashboard</Link>
  ) : (
    <Link href="/login" className={className}>Log in</Link>
  );
}
