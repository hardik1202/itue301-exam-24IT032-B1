import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext(null);

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem('swiftparcel-session') || 'null');
    if (saved && saved.customer && saved.token) {
      return { ...saved, role: saved.customer.role };
    }
  } catch (error) {
    localStorage.removeItem('swiftparcel-session');
  }
  return { customer: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    const nextSession = { ...data, role: data.customer.role };
    localStorage.setItem('swiftparcel-session', JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel-session');
    setSession({ customer: null, token: null, role: null });
  }, []);

  const value = useMemo(() => ({ ...session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
