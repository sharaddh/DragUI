import { createElement, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, Rocket, Layers, Globe, Inbox, Boxes, Terminal, Keyboard, ShieldCheck, Code2, ArrowRight, Copy, Check } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";

const SECTIONS = [
  { id: "start", label: "Getting started", icon: Rocket },
  { id: "builder", label: "The builder", icon: Layers },
  { id: "templates", label: "Templates", icon: BookOpen },
  { id: "publishing", label: "Publishing", icon: Globe },
  { id: "forms", label: "Forms & inbox", icon: Inbox },
  { id: "components", label: "Components", icon: Boxes },
  { id: "cli", label: "CLI", icon: Terminal },
  { id: "shortcuts", label: "Shortcuts", icon: Keyboard },
  { id: "api", label: "API & auth", icon: Code2 },
  { id: "security", label: "Security", icon: ShieldCheck },
];

function CodeBlock({ title, code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="ui-code mt-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wider" style={{ color: "#71717a" }}>{title}</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-zinc-400 transition hover:bg-white/10 hover:text-white" style={{ color: "#a1a1aa" }}>
          {copied ? <Check size={12} /> : <Copy size={12} />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="m-0 whitespace-pre-wrap break-words"><code>{code}</code></pre>
    </div>
  );
}

function H2({ id, icon, children }) {
  return (
    <h2 id={id} className="scroll-mt-24 flex items-center gap-2.5 text-[22px] font-semibold tracking-tight" style={{ color: "var(--ui-ink)" }}>
      <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--ui-accent-soft)", color: "var(--ui-accent)" }}>{createElement(icon, { size: 16 })}</span>
      {children}
    </h2>
  );
}

function P({ children }) {
  return <p className="mt-3 text-[14px] leading-7" style={{ color: "var(--ui-muted)" }}>{children}</p>;
}

function Steps({ items }) {
  return (
    <ol className="mt-4 space-y-3">
      {items.map(([title, body], i) => (
        <li key={title} className="ui-card flex gap-3.5 p-4">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold" style={{ background: "var(--ui-ink)", color: "var(--ui-bg)" }}>{i + 1}</span>
          <div><p className="text-[13.5px] font-semibold">{title}</p><p className="mt-1 text-[13px] leading-6" style={{ color: "var(--ui-muted)" }}>{body}</p></div>
        </li>
      ))}
    </ol>
  );
}

export default function Docs() {
  const { hash } = useLocation();
  const [active, setActive] = useState(() => hash.slice(1) || "start");
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: "smooth" }); return; }
    }
    const obs = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: "-90px 0px -70% 0px" });
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [hash]);

  return (
    <PublicLayout>
      <div className="relative overflow-hidden border-b" style={{ borderColor: "var(--ui-line)" }}>
        <div className="ui-dots pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-6 py-14 sm:py-18">
          <span className="ui-badge"><BookOpen size={12} /> Documentation</span>
          <h1 className="mt-4 max-w-2xl text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[46px]">
            Everything you need to <span className="ui-gradient-text">design &amp; publish.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-7" style={{ color: "var(--ui-muted)" }}>
            Learn the builder, publish live pages, collect submissions with forms, use the component registry and export projects with the DropUI CLI.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link to="/builder" className="ui-btn ui-btn-primary no-underline">Open the builder <ArrowRight size={14} /></Link>
            <Link to="/dashboard" className="ui-btn no-underline">Go to dashboard</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1" aria-label="Documentation sections">
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--ui-muted)" }}>On this page</p>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={() => setActive(s.id)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium no-underline transition-colors"
                style={{ color: active === s.id ? "var(--ui-accent)" : "var(--ui-muted)", background: active === s.id ? "var(--ui-accent-soft)" : "transparent" }}>
                <s.icon size={15} />{s.label}
              </a>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 space-y-14">
          <section>
            <H2 id="start" icon={Rocket}>Getting started</H2>
            <P>DropUI is a visual design studio for the web. You assemble pages from ready-made elements, style them visually, preview responsive breakpoints and publish them as live pages at <code className="ui-kbd">/p/:id</code>.</P>
            <Steps items={[
              ["Create an account", "Sign up with email and password on the login page, or use an enabled OAuth provider (Google / GitHub)."],
              ["Start from a template", "Choose a blank page, landing page, portfolio or contact layout from the dashboard."],
              ["Customize on the canvas", "Drag elements from the sidebar, select any element to edit its content, layout, colors and typography."],
              ["Save & publish", "Save drafts privately, then publish to generate a shareable public link you can update at any time."],
            ]} />
          </section>

          <section>
            <H2 id="builder" icon={Layers}>The builder</H2>
            <P>The builder has three panels: the <strong>palette</strong> on the left (Elements, Layouts, Layers), the <strong>canvas</strong> in the middle and the <strong>inspector</strong> on the right. On smaller screens the panels become slide-over drawers.</P>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Elements tab", "Click an element to add it inside the selected container, or drag it directly onto the canvas."],
                ["Layouts tab", "Insert complete editable sections: landing, portfolio and contact pages."],
                ["Layers tab", "See the page tree and jump to any nested element."],
                ["Device toolbar", "Preview Desktop, Tablet (768px) and Phone (390px) widths with zoom control."],
                ["Inspector", "Edit text, theme palette, spacing, typography, borders, background, radius and shadows."],
                ["Undo / redo", "Every change is tracked in history. Duplicate, reorder and delete layers from the inspector header."],
              ].map(([t, d]) => (
                <li key={t} className="ui-card p-4">
                  <p className="text-[13px] font-semibold">{t}</p>
                  <p className="mt-1 text-[12.5px] leading-6" style={{ color: "var(--ui-muted)" }}>{d}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <H2 id="templates" icon={BookOpen}>Templates</H2>
            <P>Starting a project from the dashboard with a layout pre-fills the canvas with editable elements, so you can publish a complete page without building from scratch.</P>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[["Landing page", "Bold hero with headline, supporting copy and a call-to-action link."], ["Portfolio", "Personal introduction section with a palette tuned for portfolios."], ["Contact form", "A page with a working form that sends messages to your private inbox."]].map(([t, d]) => (
                <div key={t} className="ui-card p-4"><p className="text-[13px] font-semibold">{t}</p><p className="mt-1 text-[12.5px] leading-6" style={{ color: "var(--ui-muted)" }}>{d}</p></div>
              ))}
            </div>
          </section>

          <section>
            <H2 id="publishing" icon={Globe}>Publishing</H2>
            <P>Projects are private by default. Publishing makes the design viewable by anyone who has the link at <code className="ui-kbd">/p/&lt;projectId&gt;</code>. You can optionally list a published project in the public marketplace from the publish dialog.</P>
            <Steps items={[
              ["Save privately", "Use Save (or Ctrl/Cmd + S) to store your draft without exposing it."],
              ["Publish", "Open the Publish dialog, optionally enable “List in marketplace”, then choose Publish now."],
              ["Share", "Copy the live link. Anyone can open it — no account required."],
              ["Update or unpublish", "Re-publish to update the live page instantly, or choose Make private to take it offline."],
            ]} />
            <P>Published pages keep their responsive inline styles and render custom registry components safely through a sandboxed live preview runtime.</P>
          </section>

          <section>
            <H2 id="forms" icon={Inbox}>Forms &amp; inbox</H2>
            <P>Add a <strong>Contact form</strong> element to any page. When the page is public, visitors can submit their email and a message. Submissions are stored on the server and shown only to the project owner.</P>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[13.5px] leading-7" style={{ color: "var(--ui-muted)" }}>
              <li>Messages are rate limited (10 submissions per minute per visitor) and validated for email format and message length (up to 2,000 characters).</li>
              <li>Open <strong>Inbox</strong> in the builder toolbar to read the latest 100 submissions for that project.</li>
              <li>Only the project owner can fetch submissions; other signed-in users receive <code className="ui-kbd">403</code> and anonymous visitors <code className="ui-kbd">401</code>.</li>
              <li>Unpublishing a page or deleting its form stops new submissions immediately.</li>
            </ul>
          </section>

          <section>
            <H2 id="components" icon={Boxes}>Components</H2>
            <P>Platform admins can create custom components and publish them to the registry from the Admin app. Published components appear automatically in the builder sidebar under <strong>Registry</strong>, and can be dragged onto the canvas like built-in elements.</P>
            <P>Custom components are written as React code and rendered through a live preview runtime, so hooks, Tailwind classes and supported libraries work out of the box. Draft components stay hidden from the user app until published.</P>
          </section>

          <section>
            <H2 id="cli" icon={Terminal}>DropUI CLI</H2>
            <P>The CLI exports your visual projects into a standard React + Vite project, so you can take your design into code. It requires Node.js 22.13 or newer.</P>
            <CodeBlock title="Install" code="npm install -g dropui-cli" />
            <CodeBlock title="Sign in & pull a project" code={`dropui login\ndropui projects\ndropui pull <projectId>\ndropui init`} />
            <CodeBlock title="Work with components" code={`dropui search button\ndropui add button\ndropui list\ndropui update button\ndropui remove button`} />
            <P>Other commands include <code className="ui-kbd">publish</code>, <code className="ui-kbd">validate</code>, <code className="ui-kbd">sync</code>, <code className="ui-kbd">whoami</code> and <code className="ui-kbd">logout</code>. Credentials are stored locally at <code className="ui-kbd">~/.dropui/auth.json</code> with restricted file permissions.</P>
          </section>

          <section>
            <H2 id="shortcuts" icon={Keyboard}>Keyboard shortcuts</H2>
            <div className="ui-card mt-4 overflow-hidden">
              {[
                ["Ctrl / Cmd + S", "Save project"],
                ["Ctrl / Cmd + Z", "Undo"],
                ["Ctrl / Cmd + Shift + Z", "Redo"],
                ["Ctrl / Cmd + D", "Duplicate selected element"],
                ["Delete / Backspace", "Delete selected element"],
                ["Escape", "Deselect, close panels or exit preview"],
              ].map(([k, d], i) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]" style={{ borderTop: i ? "1px solid var(--ui-line)" : undefined }}>
                  <span style={{ color: "var(--ui-muted)" }}>{d}</span><span className="ui-kbd">{k}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <H2 id="api" icon={Code2}>API &amp; auth</H2>
            <P>The server exposes a JSON API under <code className="ui-kbd">/api</code>. User and admin routes use Bearer JWTs: user routes accept user tokens, while <code className="ui-kbd">/api/admin/*</code> routes require an admin token.</P>
            <div className="ui-card mt-4 overflow-hidden">
              {[
                ["POST /api/auth/register", "Create a user account"],
                ["POST /api/auth/login", "Sign in and receive a JWT"],
                ["GET /api/auth/profile", "Current user profile"],
                ["GET /api/projects/list", "List your projects"],
                ["POST /api/projects/save", "Create or update a project design"],
                ["GET /api/projects/:id", "Fetch a project (owner or public)"],
                ["GET /api/projects/marketplace", "Browse public marketplace projects"],
                ["POST /api/projects/:id/submissions", "Submit a published contact form"],
                ["GET /api/projects/:id/submissions", "Owner-only inbox (latest 100)"],
                ["GET /api/registry", "List published custom components"],
                ["GET /api/health", "Service and database status"],
              ].map(([k, d], i) => (
                <div key={k} className="flex flex-col gap-1 px-4 py-2.5 text-[12.5px] sm:flex-row sm:items-center sm:justify-between" style={{ borderTop: i ? "1px solid var(--ui-line)" : undefined }}>
                  <code className="font-mono text-[12px]">{k}</code><span style={{ color: "var(--ui-muted)" }}>{d}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <H2 id="security" icon={ShieldCheck}>Security</H2>
            <P>Passwords are hashed with bcrypt and never returned by the API. Authentication uses signed JWTs, admin endpoints verify that the admin account still exists, and project access checks restrict private designs to their owners. Form submissions are validated and rate limited, uploads accept only image types up to 8 MB, and secrets are read from environment files that stay out of version control.</P>
            <P>For responsible disclosure or account deletion requests, contact the project maintainers via the GitHub repository.</P>
          </section>

          <div className="ui-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between" style={{ background: "var(--ui-accent-soft)", borderColor: "color-mix(in srgb, var(--ui-accent) 20%, var(--ui-line))" }}>
            <div><p className="text-[15px] font-semibold">Ready to build something?</p><p className="mt-1 text-[13px]" style={{ color: "var(--ui-muted)" }}>Open the studio and publish your first page in minutes.</p></div>
            <Link to="/dashboard" className="ui-btn ui-btn-primary no-underline">Open dashboard <ArrowRight size={14} /></Link>
          </div>
        </article>
      </div>
    </PublicLayout>
  );
}
