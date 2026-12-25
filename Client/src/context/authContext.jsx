import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getProfile } from "../api/profile";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await getProfile();
      if (res.data?.user) {
        setUser(res.data.user);
        return res.data.user;
      }
    } catch {
      logout();
    }
    return null;
  }, [logout]);

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getProfile()
      .then((res) => {
        if (!cancelled) setUser(res.data?.user || null);
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = useCallback(
    (nextToken, nextUser = null) => {
      if (!nextToken) return;
      localStorage.setItem("token", nextToken);
      setToken(nextToken);
      if (nextUser) {
        setUser(nextUser);
      } else {
        setLoading(true);
        getProfile()
          .then((res) => setUser(res.data?.user || null))
          .catch(() => {})
          .finally(() => setLoading(false));
      }
    },
    []
  );

  const updateUser = useCallback((patch) => {
    setUser((prev) => ({ ...prev, ...(patch || {}) }));
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, loading, login, logout, updateUser, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
