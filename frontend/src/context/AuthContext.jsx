import { createContext, useContext, useState } from 'react';
import * as authService from '../services/authService';
import { getStoredAuth } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Identity is read once from the browser and kept in state (no repeated /me calls)
  const [auth, setAuth] = useState(() => getStoredAuth());

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth(data);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // token may already be invalid; clear anyway
    }
    localStorage.removeItem('auth');
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ user: auth?.user ?? null, token: auth?.token ?? null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
