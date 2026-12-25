import { useLayoutEffect } from "react";
import { useAppearance } from "./hooks/useAppearance";
import Published from "./pages/Published";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Builder from "./pages/Builder";
import ProtectedRoute from "./middleware/ProtectedRoute";
import AuthSuccess from "./pages/AuthSuccess";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import ThemeEditor from "./pages/ThemeEditor";
import CliLogin from "./pages/CliLogin";
import UserLayout from "./layouts/UserLayout";
import Docs from "./pages/Docs";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import { loadPersistedTheme, applyDuTheme } from "./utils/theme";

const withLayout = (element) => (
  <ProtectedRoute>
    <UserLayout>{element}</UserLayout>
  </ProtectedRoute>
);

export default function App() {
  const [dark] = useAppearance();
  useLayoutEffect(() => {
    document.documentElement.dataset.mode = dark ? "dark" : "light";
    applyDuTheme(loadPersistedTheme());
  }, [dark]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/p/:id" element={<Published />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/auth-success" element={<AuthSuccess />} />
        <Route path="/cli-login" element={<CliLogin />} />
        <Route
          path="/builder"
          element={
            <ProtectedRoute>
              <Builder />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard" element={withLayout(<Dashboard />)} />
        <Route path="/projects" element={withLayout(<Projects />)} />
        <Route path="/profile" element={withLayout(<Profile />)} />
        <Route path="/settings" element={withLayout(<Settings />)} />
        <Route path="/theme" element={withLayout(<ThemeEditor />)} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
