import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Landing from "./Landing.jsx";
import AuthPage from "./AuthPage.jsx";
import UserConsole from "./UserConsole.jsx";
import AdminConsole from "./AdminConsole.jsx";

function RequireAuth({ children }) {
  const { isAuthed } = useAuth();
  if (!isAuthed) return <Navigate to="/auth" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { isAuthed, isAdmin, adminKey } = useAuth();
  if (!isAuthed) return <Navigate to="/auth" replace />;
  if (!isAdmin && !adminKey) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/app" element={<RequireAuth><UserConsole /></RequireAuth>} />
      <Route path="/admin" element={<RequireAdmin><AdminConsole /></RequireAdmin>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
