import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, register } from "./api.js";
import { useAuth } from "./auth.jsx";

export default function AuthPage() {
  const nav = useNavigate();
  const { setSession } = useAuth();

  const [mode, setMode] = useState("login"); // login|register
  const [tenant, setTenant] = useState("public");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const resp = mode === "login"
        ? await login({ tenant, email, password })
        : await register({ tenant, email, name, password });
      const data = resp.data;
      setSession({ access_token: data.access_token, user: data.user, tenant });
      if ((data.user?.role || "").toLowerCase() === "admin") nav("/admin");
      else nav("/app");
    } catch (e2) {
      setErr(e2?.detail || "Falha");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 520, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Autenticação</h2>
        <Link to="/" style={{ textDecoration: "none" }}>← Voltar</Link>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button onClick={() => setMode("login")} style={mode === "login" ? tabOn : tabOff}>Login</button>
        <button onClick={() => setMode("register")} style={mode === "register" ? tabOn : tabOff}>Registrar</button>
      </div>

      <form onSubmit={onSubmit} style={{ marginTop: 16, border: "1px solid #eee", padding: 16, borderRadius: 12 }}>
        <label style={label}>Tenant</label>
        <input value={tenant} onChange={e => setTenant(e.target.value)} style={input} placeholder="public" />

        <label style={label}>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} style={input} placeholder="email@dominio.com" />

        {mode === "register" && (
          <>
            <label style={label}>Nome</label>
            <input value={name} onChange={e => setName(e.target.value)} style={input} placeholder="Seu nome" />
          </>
        )}

        <label style={label}>Senha</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={input} placeholder="••••••••" />

        {err && <div style={{ marginTop: 12, color: "#b00020" }}>{err}</div>}

        <button disabled={busy} style={{ ...btnPrimary, width: "100%", marginTop: 14 }}>
          {busy ? "Aguarde..." : (mode === "login" ? "Entrar" : "Criar conta")}
        </button>
      </form>
    </div>
  );
}

const label = { display: "block", fontSize: 12, opacity: 0.7, marginTop: 10, marginBottom: 6 };
const input = { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd", outline: "none" };

const tabBase = { padding: "8px 10px", borderRadius: 10, border: "1px solid #ddd", background: "#fff", cursor: "pointer" };
const tabOn = { ...tabBase, borderColor: "#111" };
const tabOff = { ...tabBase, opacity: 0.7 };

const btnPrimary = { padding: "10px 14px", borderRadius: 10, border: "1px solid #111", background: "#111", color: "#fff", cursor: "pointer" };
