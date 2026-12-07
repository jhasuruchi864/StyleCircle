import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  LoginRequest,
  RegisterRequest,
  UserPublic,
} from '@/packages/shared/src/types/auth';
import { authApi } from '@/services/api/auth';
import {
  clearTokens,
  loadTokens,
  saveTokens,
} from '@/utils/tokenStorage';

interface AuthContextValue {
  user: UserPublic | null;
  isHydrating: boolean;
  signIn: (payload: LoginRequest) => Promise<UserPublic>;
  signUp: (payload: RegisterRequest) => Promise<UserPublic>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<UserPublic | null>;
  updateInterests: (interests: string[]) => Promise<UserPublic>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserPublic | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  const refreshUser = useCallback(async (): Promise<UserPublic | null> => {
    const tokens = await loadTokens();
    if (!tokens) {
      setUser(null);
      return null;
    }

    try {
      const me = await authApi.getMe();
      setUser(me);
      return me;
    } catch {
      await clearTokens();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const tokens = await loadTokens();
        if (!tokens) {
          return;
        }
        const me = await authApi.getMe();
        if (active) {
          setUser(me);
        }
      } catch {
        await clearTokens();
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (payload: LoginRequest) => {
    const response = await authApi.login(payload);
    await saveTokens({
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
    });
    setUser(response.user);
    return response.user;
  }, []);

  const signUp = useCallback(async (payload: RegisterRequest) => {
    const response = await authApi.register(payload);
    await saveTokens({
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
    });
    setUser(response.user);
    return response.user;
  }, []);

  const signOut = useCallback(async () => {
    const tokens = await loadTokens();
    if (tokens?.refreshToken) {
      try {
        await authApi.logout(tokens.refreshToken);
      } catch {
        // Proceed with local token cleanup even if server is offline
      }
    }
    await clearTokens();
    setUser(null);
  }, []);

  const updateInterests = useCallback(async (interests: string[]) => {
    const updated = await authApi.updateInterests(interests);
    setUser(updated);
    return updated;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isHydrating,
      signIn,
      signUp,
      signOut,
      refreshUser,
      updateInterests,
    }),
    [user, isHydrating, signIn, signUp, signOut, refreshUser, updateInterests],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
