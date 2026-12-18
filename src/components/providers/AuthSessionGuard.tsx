'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { COMPANY_NAME } from '@/config/site';

interface AuthSessionContextValue {
  isAuthReady: boolean;
  isSignedIn: boolean;
  userId: string | null;
}

const AuthSessionContext = createContext<AuthSessionContextValue>({
  isAuthReady: false,
  isSignedIn: false,
  userId: null,
});

export function useAuthSession() {
  return useContext(AuthSessionContext);
}

interface AuthSessionGuardProps {
  children: React.ReactNode;
  hasServerAuthHint: boolean;
}

/**
 * Prevents client-side WebSocket connections and authenticated API calls from firing
 * while Clerk is still resolving the user's saved session / token expiry.
 *
 * When there is no Clerk session hint (e.g. unauthenticated visitors or search crawlers),
 * children render immediately so full SSR HTML is preserved for SEO.
 * When a Clerk session cookie/token is present, renders a non-interactive skeleton screen
 * with static text only until Clerk resolves user details or token expiration.
 */
export function AuthSessionGuard({ children, hasServerAuthHint }: AuthSessionGuardProps) {
  const { isLoaded: isAuthLoaded, isSignedIn, userId, getToken } = useAuth();
  const { isLoaded: isUserLoaded } = useUser();
  const [tokenChecked, setTokenChecked] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const clerkLoaded = isAuthLoaded && isUserLoaded;

  useEffect(() => {
    let active = true;

    if (!clerkLoaded) {
      setTokenChecked(false);
      return;
    }

    if (!isSignedIn) {
      setTokenChecked(true);
      return;
    }

    (async () => {
      try {
        await getToken();
      } catch {
        // Token expired or refresh failed; Clerk state updates accordingly
      } finally {
        if (active) {
          setTokenChecked(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [clerkLoaded, isSignedIn, getToken]);

  useEffect(() => {
    if (!hasServerAuthHint) return;
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, 10000);
    return () => clearTimeout(timer);
  }, [hasServerAuthHint]);

  const isAuthReady = (clerkLoaded && tokenChecked) || timedOut;
  const shouldShowLoadingGate = hasServerAuthHint && !isAuthReady;

  return (
    <AuthSessionContext.Provider
      value={{
        isAuthReady,
        isSignedIn: Boolean(isSignedIn),
        userId: userId || null,
      }}
    >
      {shouldShowLoadingGate ? (
        <div
          className="min-h-screen flex flex-col bg-slate-950/90"
          role="status"
          aria-live="polite"
        >
          {/* Static Skeleton Top Bar (no links or buttons) */}
          <div className="h-16 border-b border-slate-800/80 bg-slate-950/70 px-6 md:px-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-800/80 animate-pulse" />
              <span className="font-bold text-sm tracking-tight text-slate-200">
                {COMPANY_NAME}
              </span>
            </div>
            <span className="text-xs font-medium text-slate-400">
              Verifying session...
            </span>
          </div>

          {/* Static Text + Loading Skeleton Content */}
          <div className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8 space-y-8">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-indigo-400">
                {COMPANY_NAME} Workspace
              </p>
              <p className="text-lg md:text-xl font-bold text-white">
                Loading your session and workspace...
              </p>
              <p className="text-xs text-slate-400">
                Preparing authenticated tools, deployments, and notifications.
              </p>
            </div>

            {/* Skeleton Metric Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-800/80 bg-slate-900/40 space-y-2.5 animate-pulse"
                >
                  <div className="h-3 w-24 rounded bg-slate-800" />
                  <div className="h-7 w-14 rounded bg-slate-800/90" />
                </div>
              ))}
            </div>

            {/* Skeleton Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-56 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 flex flex-col justify-between animate-pulse"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 shrink-0" />
                      <div className="space-y-2 flex-1">
                        <div className="h-3.5 w-3/4 rounded bg-slate-800" />
                        <div className="h-2.5 w-1/2 rounded bg-slate-800/70" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2.5 w-full rounded bg-slate-800/80" />
                      <div className="h-2.5 w-5/6 rounded bg-slate-800/80" />
                    </div>
                  </div>
                  <div className="h-8 w-full rounded-xl bg-slate-800/60" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthSessionContext.Provider>
  );
}
