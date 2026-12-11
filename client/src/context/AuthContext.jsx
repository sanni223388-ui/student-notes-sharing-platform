import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("notes_token")) { setLoading(false); return; }
    api.get("/auth/me").then(r => setUser(r.data.user)).catch(() => localStorage.removeItem("notes_token")).finally(() => setLoading(false));
  }, []);
  const login = async values => {
    const { data } = await api.post("/auth/login", values);
    localStorage.setItem("notes_token", data.token); setUser(data.user); return data.user;
  };
  const register = async values => {
    const { data } = await api.post("/auth/register", values);
    localStorage.setItem("notes_token", data.token); setUser(data.user); return data.user;
  };
  const logout = () => { localStorage.removeItem("notes_token"); setUser(null); };
  const updateUser = u => setUser(u);
  return <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
