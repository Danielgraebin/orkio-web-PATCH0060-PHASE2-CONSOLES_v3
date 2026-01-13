import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { adminOverview, adminAudit } from "./api.js";

export default function AdminConsole() {
  const nav = useNavigate();
  const { token, isAuthed, isAdmin, adminKey, setAdminKey, clearSession } = useAuth();
  const [overview, setOverview] = useState(null);
  const [audit, setAudit] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!isAuthed) nav("/auth");
  }, [isAuthed, nav]);

  async function load() {
    setErr("");
    try {
      const o = await adminOverview({ token, adminKey: isAdmin ? null : adminKey });
      setOverview(o.data);
      const a = await adminAudit({ token, adminKey: isAdmin ? null : adminKey, limit: 60 });
      setAudit(a.data || []);
    } catch (e) {
      setErr(e?.detail || "Sem permissão");
      setOverview(null);
      setAudit([]);
    }
  }

  useEffect(() => {
    if (!isAuthed) return;
    load();
  }, [isAuthed]);

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Admin Console</h2>
          <Link to="/app" style={{ textDecoration: "none" }}>User Console</Link>
          <Link to="/" style={{ textDecoration: "none" }}>Landing</Link>
        </div>
        <button onClick={clearSession} style={btnGhost}>Sair</button>
      </div>

      {!isAdmin && (
        <div style={{ marginTop: 16, padding: 14, border: "1px solid #eee", borderRadius: 12 }}>
          <div style={{ fontWeight: 600 }}>Admin Key</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Se seu usuário não é admin, use X-Admin-Key.</div>
          <input value={adminKey} onChange={e => setAdminKey(e.target.value)} style={input} placeholder="ADMIN_API_KEY" />
          <button onClick={load} style={{ ...btnPrimary, marginTop: 10 }}>Recarregar</button>
        </div>
      )}

      {err && <div style={{ marginTop: 14, color: "#b00020" }}>{err}</div>}

      {overview && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginTop: 18 }}>
          {Object.entries(overview).map(([k,v]) => (
            <div key={k} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{k}</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{v}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 22 }}>
        <h3>Audit (últimos)</h3>
        <div style={{ border: "1px solid #eee", borderRadius: 12, overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#fafafa" }}>
                <th style={th}>created_at</th>
                <th style={th}>tenant</th>
                <th style={th}>action</th>
                <th style={th}>status</th>
                <th style={th}>latency</th>
              </tr>
            </thead>
            <tbody>
              {audit.map(a => (
                <tr key={a.id}>
                  <td style={td}>{a.created_at}</td>
                  <td style={td}>{a.tenant}</td>
                  <td style={td}>{a.action}</td>
                  <td style={td}>{a.status_code}</td>
                  <td style={td}>{a.latency_ms}</td>
                </tr>
              ))}
              {audit.length === 0 && (
                <tr><td style={td} colSpan={5}>Sem dados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const input = { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd", outline: "none", marginTop: 8 };

const btnBase = { padding: "8px 10px", borderRadius: 10, border: "1px solid #ddd", background: "#fff", cursor: "pointer" };
const btnPrimary = { ...btnBase, borderColor: "#111", background: "#111", color: "#fff" };
const btnGhost = { ...btnBase, opacity: 0.85 };

const th = { textAlign: "left", padding: "10px 12px", borderBottom: "1px solid #eee" };
const td = { padding: "10px 12px", borderBottom: "1px solid #f3f3f3" };
