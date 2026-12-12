import { createContext, useCallback, useState } from "react";
import * as authService from "../services/authService";
import { ROLES } from "../utils/constants";

export const AuthContext = createContext(null);

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("hms_user"));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const login = async (username, password, portal = false) => {
    const res = portal
      ? await authService.portalLogin(username, password)
      : await authService.login(username, password);

    const payload = res?.data && typeof res.data === "object" ? res.data : res;
    const token = payload?.token;
    const loggedUser = payload?.user;

    if (!token || !loggedUser) {
      throw new Error(res?.message || "Invalid login response from server");
    }

    localStorage.setItem("hms_token", token);
    localStorage.setItem("hms_user", JSON.stringify(loggedUser));
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem("hms_token")) await authService.logout();
    } catch {
      /* ignore */
    }
    localStorage.removeItem("hms_token");
    localStorage.removeItem("hms_user");
    setUser(null);
  }, []);

  // Admin passes every role check
  const hasRole = (...roles) =>
    !!user && (user.role === ROLES.ADMIN || roles.flat().includes(user.role));

  return (
    <AuthContext.Provider value={{ user, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}