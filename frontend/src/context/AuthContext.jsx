import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authService.getMe();
      setUser(res?.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const signup = async (payload) => {
    const res = await authService.signup(payload);
    setUser(res.data.user);
    return res;
  };

  const signin = async (payload) => {
    const res = await authService.signin(payload);
    setUser(res.data.user);
    return res;
  };

  const adminSignin = async (payload) => {
    const res = await authService.adminSignin(payload);
    setUser(res.data.user);
    return res;
  };

  const signout = async () => {
    await authService.signout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        signup,
        signin,
        adminSignin,
        signout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
