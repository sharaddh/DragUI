import { Link } from "react-router-dom";
import { Code2, ArrowUpRight } from "lucide-react";
import Brand from "./Brand";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Dashboard", to: "/dashboard" },
      { label: "Projects", to: "/projects" },
      { label: "Builder", to: "/builder" },
      { label: "Theme editor", to: "/theme" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", to: "/docs" },
      { label: "CLI reference", to: "/docs#cli" },
      { label: "Keyboard shortcuts", to: "/docs#shortcuts" },
      { label: "GitHub", href: "https://github.com/sharadhkr/DragUI", external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms of service", to: "/terms" },
      { label: "Security", to: "/docs#security" },
    ],
  },
];

export default function SiteFooter({ compact = false }) {
  const year = new Date().getFullYear();
  if (compact) {
    return (
      <footer className="mt-10 flex flex-col gap-3 border-t pt-5 text-[12px] sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--ui-line)", color: "var(--ui-muted)" }}>
        <span>© {year} DropUI. All rights reserved.</span>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-1.5" aria-label="Footer">
          <Link className="ui-footer-link" to="/docs">Docs</Link>
          <Link className="ui-footer-link" to="/privacy">Privacy</Link>
          <Link className="ui-footer-link" to="/terms">Terms</Link>
          <a className="ui-footer-link inline-flex items-center gap-1" href="https://github.com/sharadhkr/DragUI" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a>
        </nav>
      </footer>
    );
  }
  return (
    <footer className="mt-auto border-t" style={{ borderColor: "var(--ui-line)", background: "var(--ui-card)" }}>
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Brand tagline />
          <p className="mt-4 text-[13px] leading-6" style={{ color: "var(--ui-muted)" }}>
            A visual design studio for building responsive pages, publishing them instantly and collecting form submissions.
          </p>
          <a href="https://github.com/sharadhkr/DragUI" target="_blank" rel="noreferrer"
            className="ui-btn ui-btn-sm mt-5 no-underline" style={{ color: "var(--ui-ink)" }}>
            <Code2 size={14} /> Star on GitHub
          </a>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--ui-ink)" }}>{col.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a className="ui-footer-link inline-flex items-center gap-1 no-underline" href={l.href} target="_blank" rel="noreferrer">{l.label} <ArrowUpRight size={12} /></a>
                  ) : (
                    <Link className="ui-footer-link no-underline" to={l.to}>{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t" style={{ borderColor: "var(--ui-line)" }}>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-5 text-[12px] sm:flex-row sm:items-center sm:justify-between" style={{ color: "var(--ui-muted)" }}>
          <span>© {year} DropUI. Built with care.</span>
          <span className="inline-flex items-center gap-2">
            <span className="ui-pulse inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            All systems operational
          </span>
        </div>
      </div>
    </footer>
  );
}
