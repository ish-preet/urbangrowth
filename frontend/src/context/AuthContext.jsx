import { createContext, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ugm-token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('ugm-user');
    return raw ? JSON.parse(raw) : null;
  });
  const [booting, setBooting] = useState(Boolean(token));

  function persistAuth(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken) {
      localStorage.setItem('ugm-token', nextToken);
    } else {
      localStorage.removeItem('ugm-token');
    }
    if (nextUser) {
      localStorage.setItem('ugm-user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('ugm-user');
    }
  }

  function logout() {
    persistAuth(null, null);
    setBooting(false);
  }

  async function login(credentials) {
    const response = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: credentials,
    });

    startTransition(() => {
      persistAuth(response.token, response.user);
      setBooting(false);
    });

    return response;
  }

  async function register(payload) {
    const response = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: payload,
    });

    startTransition(() => {
      persistAuth(response.token, response.user);
      setBooting(false);
    });

    return response;
  }

  useEffect(() => {
    if (!token) {
      setBooting(false);
      return undefined;
    }

    let cancelled = false;
    setBooting(true);

    apiFetch('/api/auth/me', { token })
      .then((profile) => {
        if (!cancelled) {
          persistAuth(token, profile);
        }
      })
      .catch(() => {
        if (!cancelled) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setBooting(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const value = useMemo(() => ({
    token,
    user,
    booting,
    login,
    register,
    logout,
  }), [token, user, booting]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
