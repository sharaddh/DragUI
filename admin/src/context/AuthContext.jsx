/* eslint-disable react-refresh/only-export-components */
// The context object and its useAuth hook intentionally live beside AuthProvider
// so consumers import from a single auth surface.
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import api from "../api/axios";

import PropTypes from "prop-types";

const AuthContext =
  createContext();

export const AuthProvider = ({
  children,
}) => {

  const [offline, setOffline] = useState(false);
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const login = async (
    adminId,
    password,
    setup
  ) => {

    const res =
      await api.post(
        setup ? "/admin-auth/register" : "/admin-auth/login",
        {
          adminId,
          password,
          ...setup,
        }
      );

    localStorage.setItem(
      "adminToken",
      res.data.token
    );

    setUser(res.data.admin);

    return res.data;
  };

  const logout = useCallback(
    () => {
      localStorage.removeItem(
        "adminToken"
      );
      setUser(null);
    },
    []
  );

  const fetchProfile =
    useCallback(
      async () => {

        try {

          const res =
            await api.get(
              "/admin-auth/profile"
            );

          setUser(
            res.data.admin
          );

          setOffline(false);
        } catch (error) {
          if ([401, 403].includes(error.response?.status)) logout();
          else setOffline(true);

        } finally {

          setLoading(false);

        }

      },
      [logout]
    );

  useEffect(() => {

    const token =
      localStorage.getItem(
        "adminToken"
      );

    if (token) {

      fetchProfile();

    } else {

      setLoading(false);

    }

  }, [fetchProfile]);

  useEffect(() => {
    const id = api.interceptors.response.use(null, error => {
      const token = localStorage.getItem("adminToken");
      if (error.response?.status === 401 && token &&
          error.config?.headers?.Authorization === "Bearer " + token) logout();
      return Promise.reject(error);
    });
    return () => api.interceptors.response.eject(id);
  }, [logout]);

  if (offline) return (
    <div role="alert" className="grid min-h-screen place-content-center gap-4 p-5 text-white">
      Unable to verify your session. Your sign-in is saved.
      <button className="action" onClick={fetchProfile}>Retry</button>
      <button className="action" onClick={() => { logout(); setOffline(false); }}>Sign out</button>
    </div>
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
      }}
    >

      {children}

    </AuthContext.Provider>

  );
};

export const useAuth =
() =>
  useContext(AuthContext);

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};