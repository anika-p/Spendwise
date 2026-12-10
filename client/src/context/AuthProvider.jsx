// AuthContext.jsx: shares the signed-in user and account actions across the app.
import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import {
  changeAccountPassword,
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateAccount,
} from "../services/authService";


function getReadableMessage(error) {
  return error.response?.data?.message || "We could not complete that request. Please try again.";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // The browser sends its HttpOnly session cookie to check for an existing login.
  useEffect(() => {
    let isMounted = true;
    getCurrentUser()
      .then(({ user: currentUser }) => {
        if (isMounted) setUser(currentUser);
      })
      .catch(() => {
        if (isMounted) setUser(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(async (values) => {
    try {
      const result = await registerAccount(values);
      setUser(result.user);
      return result.user;
    } catch (error) {
      throw new Error(getReadableMessage(error), { cause: error });
    }
  }, []);

  const login = useCallback(async (values) => {
    try {
      const result = await loginAccount(values);
      setUser(result.user);
      return result.user;
    } catch (error) {
      throw new Error(getReadableMessage(error), { cause: error });
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // Clear the interface even when the network is unavailable.
    } finally {
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (values) => {
    try {
      const result = await updateAccount(values);
      setUser(result.user);
      return result.user;
    } catch (error) {
      throw new Error(getReadableMessage(error), { cause: error });
    }
  }, []);

  const changePassword = useCallback(async (values) => {
    try {
      const result = await changeAccountPassword(values);
      setUser(result.user);
      return result.user;
    } catch (error) {
      throw new Error(getReadableMessage(error), { cause: error });
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, register, login, logout, updateProfile, changePassword }),
    [user, loading, register, login, logout, updateProfile, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

