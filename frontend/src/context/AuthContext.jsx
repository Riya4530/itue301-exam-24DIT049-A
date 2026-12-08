import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'swiftparcel_auth';

function loadSavedAuth() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(saved);
    return {
      customer: parsed.customer ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSavedAuth);

  /**
   * Stores authenticated user details, JWT token, and role in state and localStorage.
   */
  function login({ customer, token, role }) {
    const nextAuth = { customer, token, role };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  }

  /**
   * Clears authentication state and removes persisted session data.
   */
  function logout() {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  }

  const value = {
    customer: auth.customer,
    token: auth.token,
    role: auth.role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
