'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import type { AuthUserDto } from '@triyugi/shared';
import { ApiError, api, hasSessionHint } from './api';
import { fetchMe } from './auth-api';

const AuthContext = createContext<AuthUserDto | null>(null);

/** The signed-in user. Only works inside <AuthGate>. */
export function useAuth(): AuthUserDto {
  const user = useContext(AuthContext);
  if (!user) throw new Error('useAuth must be used inside <AuthGate>');
  return user;
}

/**
 * For public pages (like Home): the signed-in user, or null. Never redirects.
 * It only calls the API when the browser has a session cookie, so signed-out visitors cause no requests.
 */
export function useOptionalUser(): AuthUserDto | null {
  const [mayBeSignedIn, setMayBeSignedIn] = useState(false);
  useEffect(() => setMayBeSignedIn(hasSessionHint()), []);

  const { data } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
    staleTime: 60_000,
    enabled: mayBeSignedIn,
  });
  return data ?? null;
}

function FullPageMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 text-center text-pearl-muted">
      {children}
    </div>
  );
}

/** Wraps the signed-in part of the app. Sends signed-out visitors to the login page. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
    staleTime: 60_000,
  });

  const signedOut = error instanceof ApiError && error.status === 401;

  useEffect(() => {
    if (signedOut) router.replace('/login?reason=expired');
  }, [signedOut, router]);

  if (isPending || signedOut) return <FullPageMessage>Loading…</FullPageMessage>;

  if (error || !data) {
    return (
      <FullPageMessage>
        <div className="flex flex-col items-center gap-4">
          <p>We could not reach the server.</p>
          <button type="button" className="btn btn-outline" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      </FullPageMessage>
    );
  }

  return <AuthContext.Provider value={data}>{children}</AuthContext.Provider>;
}

/** Returns a function that logs out and goes to the login page. */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return async () => {
    try {
      await api('/auth/logout', { method: 'POST', skipRefresh: true });
    } catch {
      // Even if the server call fails, clear what the browser knows and leave.
    }
    queryClient.clear();
    router.replace('/login');
  };
}
