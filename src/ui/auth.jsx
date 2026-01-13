import React, { createContext, useContext, useMemo, useState, useEffect } from "react";

const KEY_TOKEN = "orkio_token";
const KEY_USER = "orkio_user";
const KEY_TENANT = "orkio_tenant";
const KEY_ADMIN_KEY = "orkio_admin_key";

const AuthCtx = createContext(null);

function readJson(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(KEY_TOKEN) || "");
  const [tenant, setTenant] = useState(() => localStorage.getItem(KEY_TENANT) || "public");
  const [user, setUser] = useState(() => readJson(KEY_USER, null));
  const [adminKey, setAdminKey] = useState(() => localStorage.getItem(KEY_ADMIN_KEY) || "");

  useEffect(() => { localStorage.setItem(KEY_TENANT, tenant || "public"); }, [tenant]);

  const value = useMemo(() => ({
    token,
    tenant,
    user,
    adminKey,
    isAuthed: !!token,
    isAdmin: (user?.role || "").toLowerCase() === "admin",
    setSession: ({ access_token, user, tenant }) => {
      const t = access_token || "";
      setToken(t);
      setUser(user || null);
      setTenant(tenant || "public");
      if (t) localStorage.setItem(KEY_TOKEN, t); else localStorage.removeItem(KEY_TOKEN);
      if (user) localStorage.setItem(KEY_USER, JSON.stringify(user)); else localStorage.removeItem(KEY_USER);
      localStorage.setItem(KEY_TENANT, tenant || "public");
    },
    clearSession: () => {
      setToken("");
      setUser(null);
      localStorage.removeItem(KEY_TOKEN);
      localStorage.removeItem(KEY_USER);
    },
    setAdminKey: (k) => {
      const v = (k || "").trim();
      setAdminKey(v);
      if (v) localStorage.setItem(KEY_ADMIN_KEY, v); else localStorage.removeItem(KEY_ADMIN_KEY);
    }
  }), [token, tenant, user, adminKey]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
