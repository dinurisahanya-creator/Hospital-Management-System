import { createContext, useCallback, useState } from "react";
import * as authService from "../services/authService";
import { ROLES } from "../utils/constants";

export const AuthContext = createContext(null);

const readUser = () => {
  try { return JSON.parse(localStorage.getItem("hms_user")); } catch { return null; }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const login = async (username, password, portal = false) => {
    const res = portal ? await authService.portalLogin(username, password) : await authService.login(username, password);
    localStorage.setItem("hms_token", res.data.token);
    localStorage.setItem("hms_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = useCallback(async () => {
    try { if (localStorage.getItem("hms_token")) await authService.logout(); } catch { /* ignore */ }
    localStorage.removeItem("hms_token");
    localStorage.removeItem("hms_user");
    setUser(null);
  }, []);

  // Admin passes every role check
  const hasRole = (...roles) => !!user && (user.role === ROLES.ADMIN || roles.flat().includes(user.role));

  return <AuthContext.Provider value={{ user, login, logout, hasRole }}>{children}</AuthContext.Provider>;
}
