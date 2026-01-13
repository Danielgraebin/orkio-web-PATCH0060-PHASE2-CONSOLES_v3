import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./auth.jsx";

export default function Landing() {
  const { isAuthed, isAdmin, clearSession } = useAuth();
  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Orkio</h1>
      <p style={{ marginTop: 0, opacity: 0.8 }}>
        Núcleo interno de orquestração. Phase 2 baseline (Landing + Consoles + Ingestão determinística).
      </p>

      <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
        {!isAuthed ? (
          <>
            <Link to="/auth" style={btnPrimary}>Entrar / Criar conta</Link>
          </>
        ) : (
          <>
            <Link to="/app" style={btnPrimary}>Ir para Console</Link>
            {isAdmin && <Link to="/admin" style={btnSecondary}>Admin</Link>}
            <button onClick={clearSession} style={btnGhost}>Sair</button>
          </>
        )}
      </div>

      <div style={{ marginTop: 32, padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
        <h3 style={{ marginTop: 0 }}>Fluxo</h3>
        <ol style={{ marginBottom: 0 }}>
          <li>Landing → Auth</li>
          <li>Auth → Console User (/app)</li>
          <li>Admin (se role=admin) → (/admin)</li>
        </ol>
      </div>
    </div>
  );
}

const btnBase = {
  display: "inline-block",
  padding: "10px 14px",
  borderRadius: 10,
  textDecoration: "none",
  border: "1px solid transparent",
  cursor: "pointer",
};

const btnPrimary = { ...btnBase, background: "#111", color: "#fff" };
const btnSecondary = { ...btnBase, background: "#fff", color: "#111", borderColor: "#111" };
const btnGhost = { ...btnBase, background: "transparent", color: "#111", borderColor: "#ddd" };
