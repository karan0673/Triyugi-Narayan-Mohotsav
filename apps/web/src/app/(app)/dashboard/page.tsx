'use client';

import { Placeholder } from '@/components/layout/placeholder';
import { useAuth } from '@/lib/auth';

export default function Page() {
  const user = useAuth();
  return <Placeholder title="Dashboard" note={`Welcome, ${user.name}. Your role: ${user.role}.`} />;
}
