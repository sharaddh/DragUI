import { Link } from "react-router-dom";

export function LogoMark({ size = 30 }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-[9px]"
      style={{
        width: size, height: size,
        background: "linear-gradient(140deg, #8b5cf6 0%, #6366f1 48%, #2563eb 100%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 4px 12px -4px rgba(99,102,241,.55)",
      }}
    >
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4" width="7" height="7" rx="2" fill="white" fillOpacity=".95" />
        <rect x="13" y="4" width="7" height="7" rx="2" fill="white" fillOpacity=".55" />
        <rect x="4" y="13" width="7" height="7" rx="2" fill="white" fillOpacity=".55" />
        <rect x="13" y="13" width="7" height="7" rx="2" fill="white" fillOpacity=".95" />
      </svg>
    </span>
  );
}

export default function Brand({ to = "/dashboard", tagline = false }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 no-underline" style={{ color: "var(--ui-ink)" }}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight">DropUI</span>
        {tagline && <span className="mt-1 text-[11px]" style={{ color: "var(--ui-muted)" }}>Design studio</span>}
      </span>
    </Link>
  );
}
