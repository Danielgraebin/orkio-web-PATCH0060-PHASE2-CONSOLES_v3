export function apiBase() {
  const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
  return base;
}

function headers({ token, extra = {} }) {
  const h = { ...extra };
  if (token) h["Authorization"] = "Bearer " + token;
  return h;
}

async function parseJson(res) {
  const text = await res.text();
  try { return text ? JSON.parse(text) : {}; } catch { return { detail: text }; }
}

export async function apiFetch(path, { method = "GET", token, body, contentType = "application/json" } = {}) {
  const opts = { method, headers: headers({ token, extra: {} }) };
  if (body !== undefined) {
    if (contentType === "application/json") {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    } else {
      opts.body = body; // FormData
    }
  }
  const res = await fetch(apiBase() + path, opts);
  const request_id = res.headers.get("x-request-id") || "";
  const data = await parseJson(res);
  if (!res.ok) {
    const err = { status: res.status, detail: data.detail || res.statusText, request_id, data };
    throw err;
  }
  return { data, request_id };
}

export async function register({ tenant = "public", email, name, password }) {
  return apiFetch("/api/auth/register", { method: "POST", body: { tenant, email, name, password } });
}

export async function login({ tenant = "public", email, password }) {
  return apiFetch("/api/auth/login", { method: "POST", body: { tenant, email, password } });
}

export async function me({ token }) {
  return apiFetch("/api/me", { token });
}

export async function listThreads({ token }) {
  return apiFetch("/api/threads", { token });
}

export async function createThread({ token, title = "Nova conversa" }) {
  return apiFetch("/api/threads", { method: "POST", token, body: { title } });
}

export async function listMessages({ token, thread_id }) {
  const qs = new URLSearchParams({ thread_id });
  return apiFetch("/api/messages?" + qs.toString(), { token });
}

export async function chat({ token, thread_id, message, top_k = 6 }) {
  return apiFetch("/api/chat", { method: "POST", token, body: { thread_id, message, top_k } });
}

export async function uploadFile({ token, file, thread_id }) {
  const fd = new FormData();
  fd.append("file", file);
  if (thread_id) fd.append("thread_id", thread_id);
  return apiFetch("/api/files/upload", { method: "POST", token, body: fd, contentType: "multipart/form-data" });
}

export async function adminOverview({ token, adminKey }) {
  const extra = {};
  if (adminKey) extra["X-Admin-Key"] = adminKey;
  const opts = { method: "GET", token };
  // apiFetch doesn't accept extra headers; do direct fetch for this endpoint
  const res = await fetch(apiBase() + "/api/admin/overview", { method: "GET", headers: headers({ token, extra }) });
  const request_id = res.headers.get("x-request-id") || "";
  const data = await parseJson(res);
  if (!res.ok) throw { status: res.status, detail: data.detail || res.statusText, request_id, data };
  return { data, request_id };
}

export async function adminAudit({ token, adminKey, limit = 100 }) {
  const extra = {};
  if (adminKey) extra["X-Admin-Key"] = adminKey;
  const qs = new URLSearchParams({ limit: String(limit) });
  const res = await fetch(apiBase() + "/api/admin/audit?" + qs.toString(), { method: "GET", headers: headers({ token, extra }) });
  const request_id = res.headers.get("x-request-id") || "";
  const data = await parseJson(res);
  if (!res.ok) throw { status: res.status, detail: data.detail || res.statusText, request_id, data };
  return { data, request_id };
}
