import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { listThreads, listMessages, chat, uploadFile, createThread } from "./api.js";

export default function UserConsole() {
  const nav = useNavigate();
  const { token, isAuthed, clearSession, isAdmin } = useAuth();

  const [threads, setThreads] = useState([]);
  const [threadId, setThreadId] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");

  const [err, setErr] = useState("");

  useEffect(() => {
    if (!isAuthed) nav("/auth");
  }, [isAuthed, nav]);

  async function loadThreads() {
    const resp = await listThreads({ token });
    const ts = resp.data || [];
    setThreads(ts);
    if (!threadId && ts.length) setThreadId(ts[0].id);
    if (!ts.length) setThreadId("");
  }

  async function loadMsgs(tid) {
    if (!tid) { setMessages([]); return; }
    const resp = await listMessages({ token, thread_id: tid });
    setMessages(resp.data || []);
  }

  useEffect(() => {
    if (!isAuthed) return;
    loadThreads().catch(() => {});
  }, [isAuthed]);

  useEffect(() => {
    if (!isAuthed) return;
    loadMsgs(threadId).catch(() => {});
  }, [threadId]);

  async function onNewThread() {
    setErr("");
    try {
      const resp = await createThread({ token, title: "Nova conversa" });
      await loadThreads();
      setThreadId(resp.data.id);
    } catch (e) {
      setErr(e?.detail || "Falha criando thread");
    }
  }

  async function onSend() {
    const text = input.trim();
    if (!text) return;
    setErr("");
    setBusy(true);
    try {
      const resp = await chat({ token, thread_id: threadId || null, message: text, top_k: 6 });
      const tid = resp.data.thread_id;
      setInput("");
      if (!threadId) setThreadId(tid);
      await loadThreads();
      await loadMsgs(tid);
    } catch (e) {
      if (e?.status === 401) {
        clearSession();
        nav("/auth");
        return;
      }
      setErr(e?.detail || "Falha ao enviar");
    } finally {
      setBusy(false);
    }
  }

  async function onUpload(ev) {
    const file = ev.target.files?.[0];
    ev.target.value = "";
    if (!file) return;
    setUploadStatus("");
    setUploadBusy(true);
    try {
      const resp = await uploadFile({ token, file, thread_id: threadId || null });
      setUploadStatus(`OK: ${resp.data.filename} (chars extraídos: ${resp.data.extracted_chars})`);
    } catch (e) {
      setUploadStatus(`ERRO: ${e?.detail || "falha"}`);
    } finally {
      setUploadBusy(false);
    }
  }

  return (
    <div style={{ fontFamily: "system-ui", height: "100vh", display: "flex" }}>
      <aside style={{ width: 280, borderRight: "1px solid #eee", padding: 14, overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link to="/" style={{ textDecoration: "none" }}><strong>Orkio</strong></Link>
          <button onClick={clearSession} style={btnGhost}>Sair</button>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button onClick={onNewThread} style={btnSecondary}>+ Nova</button>
          <button onClick={() => loadThreads()} style={btnGhost}>↻</button>
          {isAdmin && <Link to="/admin" style={{ ...btnGhost, textDecoration: "none" }}>Admin</Link>}
        </div>

        <h4 style={{ marginTop: 16, marginBottom: 8 }}>Conversas</h4>
        {threads.length === 0 && <div style={{ opacity: 0.7 }}>Nenhuma conversa.</div>}
        {threads.map(t => (
          <div key={t.id}
               onClick={() => setThreadId(t.id)}
               style={{ padding: "10px 10px", borderRadius: 10, cursor: "pointer",
                        background: t.id === threadId ? "#f2f2f2" : "transparent" }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{t.title}</div>
            <div style={{ fontSize: 12, opacity: 0.6 }}>{t.id.slice(0,8)}</div>
          </div>
        ))}

        <div style={{ marginTop: 18, paddingTop: 12, borderTop: "1px solid #eee" }}>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Upload de documento</label>
          <input type="file" onChange={onUpload} disabled={uploadBusy} style={{ display: "block", marginTop: 8 }} />
          {uploadStatus && <div style={{ marginTop: 8, fontSize: 12 }}>{uploadStatus}</div>}
        </div>
      </aside>

      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: 14, borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between" }}>
          <div style={{ fontWeight: 600 }}>
            {threadId ? `Thread ${threadId.slice(0,8)}` : "Sem thread selecionada"}
          </div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Chat via /api/chat (não-stream)</div>
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: 14 }}>
          {messages.map(m => (
            <div key={m.id} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{m.role}</div>
              <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.35 }}>{m.content}</div>
            </div>
          ))}
          {err && <div style={{ color: "#b00020" }}>{err}</div>}
        </div>

        <div style={{ padding: 14, borderTop: "1px solid #eee", display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Digite sua mensagem..."
            style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
          />
          <button onClick={onSend} disabled={busy} style={btnPrimary}>{busy ? "..." : "Enviar"}</button>
        </div>
      </main>
    </div>
  );
}

const btnBase = {
  padding: "8px 10px",
  borderRadius: 10,
  border: "1px solid #ddd",
  background: "#fff",
  cursor: "pointer",
};

const btnPrimary = { ...btnBase, borderColor: "#111", background: "#111", color: "#fff" };
const btnSecondary = { ...btnBase, borderColor: "#111" };
const btnGhost = { ...btnBase, opacity: 0.85 };
