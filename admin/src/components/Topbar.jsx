import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, LogOut, Shield, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Topbar({ onMenuClick = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/components?q=${encodeURIComponent(q)}` : "/components");
  };

  const displayName = user?.adminId || user?.email || "Admin";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#050505]/75 px-4 font-sans backdrop-blur-2xl sm:px-6 lg:px-8">
      {/* Mobile menu */}
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 text-white/70 transition hover:bg-white/[0.08] hover:text-white lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Global search */}
      <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 md:block">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <Search className="h-4 w-4 text-white/40 transition-colors group-focus-within:text-purple-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search components..."
          className="w-full rounded-full border border-white/[0.05] bg-white/[0.03] py-2.5 pl-11 pr-4 text-sm text-white placeholder-white/30 transition-all duration-300 focus:border-purple-500/30 focus:bg-white/[0.06] focus:outline-none focus:ring-4 focus:ring-purple-500/10"
        />
      </form>

      {/* Right actions */}
      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => navigate("/collaboration")}
          className="relative rounded-full border border-white/[0.05] bg-white/[0.03] p-2.5 text-white/60 transition-all hover:scale-105 hover:bg-white/[0.08] hover:text-white active:scale-95"
          title="Team activity"
          aria-label="Team activity"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full border-2 border-[#050505] bg-purple-500" />
        </button>

        <div className="hidden h-8 w-px bg-gradient-to-b from-transparent via-white/[0.15] to-transparent sm:block" />

        <div className="flex items-center gap-3 pl-1 sm:pl-2">
          <div className="hidden flex-col items-end sm:flex">
            <span className="text-sm font-semibold tracking-wide text-white/90">
              {displayName}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              System Online
            </span>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.15] bg-gradient-to-tr from-purple-600/20 to-blue-500/20 shadow-[0_0_15px_rgba(255,255,255,0.05)]">
            <Shield className="h-5 w-5 text-white/80" />
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="group flex items-center gap-2 rounded-xl border border-transparent px-2.5 py-2.5 text-sm font-semibold text-white/50 transition-all duration-300 hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400 sm:ml-2 sm:px-4"
          title="Logout"
        >
          <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span className="hidden sm:inline-block">Logout</span>
        </button>
      </div>
    </header>
  );
}
