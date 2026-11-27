import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthContext } from './authContextObject';
import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';
import {
  refreshSessionToken,
  setAccessToken,
  setSessionExpiredHandler,
} from '../api/client';

const SESSION_FLAG_KEY = 'viteblog_has_session';

function setSessionHint(active) {
  try {
    if (active) {
      localStorage.setItem(SESSION_FLAG_KEY, '1');
    } else {
      localStorage.removeItem(SESSION_FLAG_KEY);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

function hasSessionHint() {
  try {
    return localStorage.getItem(SESSION_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setSessionHint(false);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setSessionHint(false);
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  // Silently restore session via HttpOnly refresh cookie if user has an active session hint
  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
      if (!hasSessionHint()) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const token = await refreshSessionToken();
        if (!token) {
          if (active) clearSession();
          return;
        }
        const res = await userApi.getMe();
        if (active && res?.data?.user) {
          setUser(res.data.user);
        } else if (active) {
          clearSession();
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    bootstrapAuth();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    if (res?.data?.user) {
      setUser(res.data.user);
      setSessionHint(true);
    }
    return res;
  }, []);

  const register = useCallback(async (data) => {
    const res = await authApi.register(data);
    if (res?.data?.user) {
      setUser(res.data.user);
      setSessionHint(true);
    }
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const res = await userApi.getMe();
    if (res?.data?.user) {
      setUser(res.data.user);
    }
    return res?.data?.user || null;
  }, []);

  const updateLocalUser = useCallback((partialOrUser) => {
    setUser((prev) => (prev ? { ...prev, ...partialOrUser } : partialOrUser));
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      isWriter: user?.role === 'writer' || user?.role === 'admin',
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      logoutAll,
      refreshUser,
      updateLocalUser,
      clearSession,
    }),
    [
      user,
      isInitializing,
      login,
      register,
      logout,
      logoutAll,
      refreshUser,
      updateLocalUser,
      clearSession,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
