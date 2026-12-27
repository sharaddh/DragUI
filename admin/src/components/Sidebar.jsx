import PropTypes from "prop-types";
import {
  LayoutDashboard,
  Boxes,
  Sparkles,
  Users,
  Store,
  LogOut,
  X,
  Shield,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard, end: true },
  { name: "Components", path: "/components", icon: Boxes },
  { name: "AI Studio", path: "/ai-studio", icon: Sparkles },
  { name: "Marketplace", path: "/marketplace", icon: Store },
  { name: "Collaboration", path: "/collaboration", icon: Users },
];

export default function Sidebar({ open = false, onClose = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.adminId || user?.email || "Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col border-r border-white/[0.08] bg-[#070709]/95 font-sans backdrop-blur-3xl transition-transform duration-300 lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 lg:bg-[#050505]/60 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-6 pb-4 lg:p-8 lg:pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-white/20 to-white/5 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
              <div className="h-3 w-3 animate-pulse rounded-full bg-white" />
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
                DropUI
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/30">
                Admin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-white/70 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "border-white/[0.08] bg-violet-500/15 text-violet-100 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                    : "border-transparent text-white/70 hover:bg-white/[0.03] hover:text-white/90"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                      isActive ? "text-purple-300" : ""
                    }`}
                  />
                  <span>{item.name}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-purple-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Account / Logout */}
        <div className="border-t border-white/[0.06] p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-3xl border border-white/[0.05] bg-white/[0.02] p-3 text-left transition hover:border-red-500/20 hover:bg-red-500/[0.06]"
            title="Sign out"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-tr from-purple-500/20 to-blue-500/20">
              {user ? (
                <span className="text-xs font-bold text-white/80">{initials}</span>
              ) : (
                <Shield className="h-4 w-4 text-white/70" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white/90">{displayName}</p>
              <p className="truncate text-xs text-white/40">
                {user?.role || "Administrator"} · Sign out
              </p>
            </div>
            <LogOut className="h-4 w-4 shrink-0 text-white/30 transition-colors group-hover:text-red-400" />
          </button>
        </div>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
};
