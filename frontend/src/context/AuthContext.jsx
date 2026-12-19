import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'estateiq_token';
const USER_KEY = 'estateiq_user';
const GUEST_FAVS_KEY = 'estateiq_guest_favourites';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [favourites, setFavourites] = useState(() => {
    try {
      const raw = localStorage.getItem(GUEST_FAVS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const persistAuth = useCallback((nextToken, nextUser) => {
    if (nextToken && nextUser) {
      localStorage.setItem(TOKEN_KEY, nextToken);
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
      if (Array.isArray(nextUser.favourites)) {
        setFavourites(nextUser.favourites);
      }
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken('');
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const res = await apiRequest('/auth/me');
      persistAuth(activeToken, res.data);
      return res.data;
    } catch {
      persistAuth('', null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [persistAuth]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!token) {
      localStorage.setItem(GUEST_FAVS_KEY, JSON.stringify(favourites));
    }
  }, [favourites, token]);

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistAuth(res.token, res.data);
    // Sync full profile (includes favourites)
    try {
      const me = await apiRequest('/auth/me');
      persistAuth(res.token, me.data);
      return me.data;
    } catch {
      return res.data;
    }
  };

  const register = async ({ name, email, password, role = 'user' }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
  };

  const logout = () => {
    persistAuth('', null);
    try {
      const guestFavs = localStorage.getItem(GUEST_FAVS_KEY);
      setFavourites(guestFavs ? JSON.parse(guestFavs) : []);
    } catch {
      setFavourites([]);
    }
  };

  const toggleFavourite = async (propertyId) => {
    if (!propertyId) return;
    const isMongoId = /^[a-f\d]{24}$/i.test(String(propertyId));

    if (token && isMongoId) {
      try {
        const res = await apiRequest(`/users/favourites/${propertyId}`, {
          method: 'POST',
        });
        setFavourites(res.favourites || []);
        return;
      } catch {
        // Fallback to local toggle if network/demo
      }
    }

    setFavourites((prev) =>
      prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        favourites,
        login,
        register,
        logout,
        refreshUser,
        toggleFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
