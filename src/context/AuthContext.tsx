import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { StellarAlertsApiClient } from '@/lib/api';
import { MockStellarAlertsApiClient, type ApiClientLike } from '@/lib/mockApi';
import type { UserProfile, WorkspaceSummary } from '@/types/api';

const SESSION_TOKEN_KEY = 'stellar_alerts_session_token';
const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3001';
const IS_DEMO_MODE = process.env.EXPO_PUBLIC_DEMO_MODE !== 'false';

export interface AuthContextValue {
  token: string | null;
  user: UserProfile | null;
  personalWorkspace: WorkspaceSummary | null;
  isRestoring: boolean;
  isDemoMode: boolean;
  api: ApiClientLike;
  signInWithToken: (sessionToken: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  const tokenRef = useRef<string | null>(null);
  const workspaceIdRef = useRef<string | null>(null);

  const personalWorkspace = useMemo(() => {
    const list = user?.workspaces ?? [];
    return list.find((w) => w.type === 'personal') ?? list[0] ?? null;
  }, [user?.workspaces]);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    workspaceIdRef.current = personalWorkspace?.id ?? null;
  }, [personalWorkspace?.id]);

  const api = useMemo<ApiClientLike>(() => {
    if (IS_DEMO_MODE) {
      return new MockStellarAlertsApiClient();
    }
    return new StellarAlertsApiClient({
      baseUrl: DEFAULT_API_BASE_URL,
      getToken: () => tokenRef.current,
      getWorkspaceId: () => workspaceIdRef.current,
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!tokenRef.current) return;
    try {
      const res = await api.getMe();
      setUser(res.user);
    } catch {
      // Token expired or invalid -> clear session
      tokenRef.current = null;
      setToken(null);
      setUser(null);
      await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY).catch(() => {});
    }
  }, [api]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
        if (stored && active) {
          tokenRef.current = stored;
          setToken(stored);
          await refreshProfile();
        }
      } finally {
        if (active) setIsRestoring(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshProfile]);

  const signInWithToken = useCallback(
    async (sessionToken: string) => {
      tokenRef.current = sessionToken;
      setToken(sessionToken);
      await SecureStore.setItemAsync(SESSION_TOKEN_KEY, sessionToken);
      await refreshProfile();
    },
    [refreshProfile],
  );

  const signOut = useCallback(async () => {
    tokenRef.current = null;
    workspaceIdRef.current = null;
    setToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY).catch(() => {});
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      personalWorkspace,
      isRestoring,
      isDemoMode: IS_DEMO_MODE,
      api,
      signInWithToken,
      signOut,
      refreshProfile,
    }),
    [token, user, personalWorkspace, isRestoring, api, signInWithToken, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
