import { Link, NavLink } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Brand from "../components/Brand";
import ThemeSwitch from "../components/ThemeSwitch";
import SiteFooter from "../components/SiteFooter";

const LINKS = [
  { to: "/docs", label: "Docs" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
];

export default function PublicLayout({ children }) {
  const loggedIn = Boolean(localStorage.getItem("token"));
  return (
    <div className="ui-shell flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b backdrop-blur-xl" style={{ borderColor: "var(--ui-line)", background: "color-mix(in srgb, var(--ui-bg) 82%, transparent)" }}>
        <div className="mx-auto flex h-15 w-full max-w-6xl items-center gap-4 px-6" style={{ height: 60 }}>
          <Brand to="/docs" />
          <nav className="ml-4 hidden items-center gap-1 sm:flex" aria-label="Site">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className="rounded-lg px-3 py-1.5 text-[13px] font-medium no-underline transition-colors"
                style={({ isActive }) => ({ color: isActive ? "var(--ui-ink)" : "var(--ui-muted)", background: isActive ? "var(--ui-soft)" : "transparent" })}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeSwitch />
            <Link to={loggedIn ? "/dashboard" : "/login"} className="ui-btn ui-btn-primary ui-btn-sm no-underline">
              {loggedIn ? "Open dashboard" : "Sign in"} <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
