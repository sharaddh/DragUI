import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import ProtectedRoute from "../middleware/ProtectedRoute";
import AdminLayout from "../layouts/AdminLayout";

const Editor = lazy(() => import("../pages/ComponentEditor"));
const pages = [
  ["/", lazy(() => import("../pages/Dashboard"))],
  ["/components", lazy(() => import("../pages/Components"))],
  ["/marketplace", lazy(() => import("../pages/Marketplace"))],
  ["/ai-studio", lazy(() => import("../pages/AIStudio"))],
  ["/collaboration", lazy(() => import("../pages/Collaboration"))],
];

export default function AppRoutes() {
  return (
    <Suspense fallback={<div role="status" className="p-8 text-zinc-300">Loading workspace…</div>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        {pages.map(([path, Page]) => (
          <Route key={path} path={path} element={
            <ProtectedRoute><AdminLayout><Page /></AdminLayout></ProtectedRoute>
          } />
        ))}
        {["/components/new", "/components/edit/:id"].map(path => (
          <Route key={path} path={path} element={<ProtectedRoute><Editor /></ProtectedRoute>} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
