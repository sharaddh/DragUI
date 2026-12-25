import { createElement, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box, Plus, ArrowRight, Globe, Lock, Clock, Sparkles, Terminal,
  Layers, Copy, Check, Palette, BookOpen, Inbox, ExternalLink, RefreshCw,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import { getProjects } from "../api/projects";
import { copyText } from "../utils/clipboard";
import CreateProjectModal from "../components/CreateProjectModal";
import { RowsSkeleton, Skeleton } from "../components/LoadingSkeleton";

const TEMPLATES = [
  { key: "blank", name: "Blank page", desc: "Start from scratch", title: "+" },
  { key: "landing", name: "Landing page", desc: "Hero & call to action", title: "Ideas into motion." },
  { key: "portfolio", name: "Portfolio", desc: "Personal showcase", title: "Alex Morgan" },
  { key: "contact", name: "Contact page", desc: "Form & inbox", title: "Let’s talk." },
];

function StatCard({ label, value, hint, icon: Icon, loading }) {
  return (
    <div className="ui-card ui-card-hover p-5">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] font-medium" style={{ color: "var(--ui-muted)" }}>{label}</p>
        <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--ui-soft)", color: "var(--ui-muted)" }}>
          {createElement(Icon, { size: 15, strokeWidth: 1.9 })}
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-2.5 h-[26px] w-16"/>
      ) : (
        <p className="mt-2.5 text-[26px] font-semibold leading-none tracking-[-0.03em]">{value}</p>
      )}
      <p className="mt-2 text-[11.5px]" style={{ color: "var(--ui-muted)" }}>{hint}</p>
    </div>
  );
}

function HeroWindow() {
  return (
    <div className="hero-window" aria-hidden="true">
      <div className="hero-bar">
        <span /><span /><span />
        <i>dropui.app/p/live</i>
      </div>
      <div className="hero-page">
        <span className="hero-pill">ORBIT ✳ STUDIO</span>
        <strong>Ideas into motion.</strong>
        <em>Thoughtful digital products for ambitious teams.</em>
        <span className="hero-cta">Get in touch ↗</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState("");

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await getProjects();
      setProjects(res.data.projects || []);
    } catch {
      setLoadError("Could not load your projects right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const copy = async (label, text) => {
    if (await copyText(text)) {
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    }
  };

  const recent = projects.slice(0, 5);
  const publicCount = projects.filter((p) => p.isPublic).length;
  const privateCount = projects.length - publicCount;
  const liveCount = projects.filter((p) => p.isPublic && p.design).length;
  const lastUpdated = projects[0]?.updatedAt
    ? new Date(projects[0].updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "—";
  const firstName = user?.username || user?.email?.split("@")[0] || "there";

  return (
    <div className="ui-enter space-y-8">
      {/* Hero */}
      <section className="ui-card relative overflow-hidden p-6 sm:p-8" style={{ boxShadow: "var(--ui-shadow-lg)" }}>
        <div className="ui-dots pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="ui-orb -right-16 -top-24 h-72 w-72" style={{ background: "radial-gradient(circle, #8b5cf6, transparent 68%)", opacity: 0.28 }} aria-hidden="true" />
        <div className="ui-orb -bottom-28 left-1/3 h-56 w-56" style={{ background: "radial-gradient(circle, #3b82f6, transparent 68%)", opacity: 0.18 }} aria-hidden="true" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <span className="ui-badge"><Sparkles size={12} style={{ color: "var(--ui-accent)" }} /> Your design studio</span>
            <h1 className="mt-4 text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[38px]">
              Welcome back, <span className="ui-gradient-text">{firstName}</span>
            </h1>
            <p className="mt-3 max-w-md text-[14px] leading-6" style={{ color: "var(--ui-muted)" }}>
              Design responsive pages on a visual canvas, publish them with one click and collect messages from your visitors.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button type="button" onClick={() => setModalOpen(true)} className="ui-btn ui-btn-primary ui-shine">
                <Plus size={15} /> New project
              </button>
              <Link to="/builder" className="ui-btn no-underline">
                <Layers size={15} /> Open builder
              </Link>
              <Link to="/docs" className="ui-btn ui-btn-ghost no-underline" style={{ color: "var(--ui-muted)" }}>
                <BookOpen size={15} /> Docs
              </Link>
            </div>
          </div>
          <div className="hidden justify-self-end sm:block"><HeroWindow /></div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Workspace stats">
        <StatCard label="Total projects" value={projects.length} hint="Saved in your workspace" icon={Box} loading={loading} />
        <StatCard label="Published pages" value={liveCount} hint="Live and shareable" icon={Globe} loading={loading} />
        <StatCard label="Private drafts" value={privateCount} hint="Visible only to you" icon={Lock} loading={loading} />
        <StatCard label="Last activity" value={lastUpdated} hint="Most recent project update" icon={Clock} loading={loading} />
      </section>

      {/* Templates */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">Start from a template</h2>
            <p className="mt-1 text-[13px]" style={{ color: "var(--ui-muted)" }}>Editable pages with layout, palette and typography ready to go.</p>
          </div>
          <Link to="/builder" className="ui-btn ui-btn-ghost ui-btn-sm hidden no-underline sm:inline-flex">Blank canvas <ArrowRight size={13} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {TEMPLATES.map((tpl) => (
            <Link key={tpl.key} to={tpl.key === "blank" ? "/builder" : `/builder?layout=${tpl.key}`} className="ui-card ui-card-hover group block overflow-hidden no-underline" style={{ color: "var(--ui-ink)" }}>
              <div className={`tpl tpl-${tpl.key}`}>
                <strong>{tpl.title}</strong>
                {tpl.key !== "blank" && <><i /><i /><span /></>}
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold">{tpl.name}</p>
                  <p className="truncate text-[11.5px]" style={{ color: "var(--ui-muted)" }}>{tpl.desc}</p>
                </div>
                <ArrowRight size={15} className="shrink-0 transition-transform group-hover:translate-x-0.5" style={{ color: "var(--ui-muted)" }} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent + side */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
        <div className="ui-card overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b px-5 py-4" style={{ borderColor: "var(--ui-line)" }}>
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Recent projects</h2>
              <p className="mt-0.5 text-[12px]" style={{ color: "var(--ui-muted)" }}>Jump back into your latest work</p>
            </div>
            <Link to="/projects" className="ui-btn ui-btn-ghost ui-btn-sm no-underline" style={{ color: "var(--ui-muted)" }}>View all <ArrowRight size={13} /></Link>
          </div>

          {loading ? (
            <RowsSkeleton/>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="text-[13px] font-medium" style={{ color: "#dc2626" }}>{loadError}</p>
              <button type="button" onClick={loadProjects} className="ui-btn ui-btn-sm"><RefreshCw size={13} /> Retry</button>
            </div>
          ) : recent.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: "var(--ui-accent-soft)", color: "var(--ui-accent)" }}><Layers size={20} /></span>
              <p className="mt-4 text-[14px] font-semibold">No projects yet</p>
              <p className="mt-1 max-w-xs text-[12.5px] leading-5" style={{ color: "var(--ui-muted)" }}>Create your first project and start dragging elements onto the canvas.</p>
              <button type="button" onClick={() => setModalOpen(true)} className="ui-btn ui-btn-primary ui-btn-sm mt-5"><Plus size={14} /> Create project</button>
            </div>
          ) : (
            <ul>
              {recent.map((project, index) => {
                const id = project.projectId || project._id;
                const live = project.isPublic && project.design;
                return (
                  <li key={project._id || id} className="dash-row" style={{ borderTop: index ? "1px solid var(--ui-line)" : undefined }}>
                    <span className="dash-proj-icon"><Box size={16} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold">{project.name}</p>
                      <p className="truncate text-[12px]" style={{ color: "var(--ui-muted)" }}>
                        {project.description || "No description"} · Updated {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
                    <span className={`ui-badge ${live ? "ui-badge-live" : ""}`}>
                      {live && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                      {live ? "Live" : project.isPublic ? "Public" : "Private"}
                    </span>
                    {live && (
                      <Link to={`/p/${id}`} target="_blank" className="ui-btn ui-btn-ghost ui-icon-btn !h-8 !w-8" title="View live page" aria-label="View live page"><ExternalLink size={14} /></Link>
                    )}
                    <Link to={`/builder?project=${id}`} className="ui-btn ui-btn-sm no-underline">Open</Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="space-y-5">
          <div className="ui-card p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: "var(--ui-accent-soft)", color: "var(--ui-accent)" }}><Sparkles size={14} /></span>
              <h2 className="text-[14px] font-semibold">Quick start</h2>
            </div>
            <ol className="mt-4 space-y-1">
              {[
                [Plus, "Create a project", "Pick a template or blank page", "/builder"],
                [Palette, "Customize your design", "Elements, colors, typography", "/builder"],
                [Globe, "Publish & share", "Get a live link to send anyone", "/docs#publishing"],
                [Inbox, "Read form messages", "Submissions land in your inbox", "/docs#forms"],
              ].map(([Icon, title, desc, to], i) => (
                <li key={title}>
                  <Link to={to} className="dash-step no-underline" style={{ color: "var(--ui-ink)" }}>
                    <span className="dash-step-num">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-medium">{title}</span>
                      <span className="block truncate text-[11.5px]" style={{ color: "var(--ui-muted)" }}>{desc}</span>
                    </span>
                    {createElement(Icon, { size: 14, style: { color: "var(--ui-muted)" } })}
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="ui-card overflow-hidden p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: "var(--ui-soft)", color: "var(--ui-muted)" }}><Terminal size={14} /></span>
              <h2 className="text-[14px] font-semibold">DropUI CLI</h2>
              <Link to="/docs#cli" className="ml-auto text-[11.5px] font-medium no-underline" style={{ color: "var(--ui-accent)" }}>Docs</Link>
            </div>
            <p className="mt-3 text-[12px] leading-5" style={{ color: "var(--ui-muted)" }}>Export any project to React + Vite from your terminal.</p>
            <div className="mt-3 space-y-2">
              {[
                ["install", "npm i -g dropui-cli"],
                ["pull", projects[0] ? `dropui pull ${projects[0].projectId || projects[0]._id}` : "dropui pull <projectId>"],
              ].map(([label, cmd]) => (
                <button key={label} type="button" onClick={() => copy(label, cmd)}
                  className="flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left font-mono text-[11.5px] transition-colors hover:border-[var(--ui-accent)]"
                  style={{ borderColor: "var(--ui-line)", background: "var(--ui-soft)", color: "var(--ui-ink)" }} title={`Copy ${cmd}`}>
                  <span className="truncate">$ {cmd}</span>
                  <span className="ml-auto shrink-0" style={{ color: "var(--ui-muted)" }}>{copied === label ? <Check size={13} /> : <Copy size={13} />}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CreateProjectModal open={modalOpen} onClose={() => { setModalOpen(false); loadProjects(); }} />
    </div>
  );
}
