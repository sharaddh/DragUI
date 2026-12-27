import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Store,
  RefreshCw,
  Search,
  Download,
  Eye,
  Pencil,
  Copy,
  Check,
  Folder,
  ExternalLink,
  Sparkles,
  Loader2,
  AlertCircle,
  Boxes,
} from "lucide-react";
import { getMarketplaceProjects, getPopularComponents } from "../api/marketplaceApi";

const CLIENT_URL = import.meta.env.VITE_CLIENT_URL ||
  (import.meta.env.PROD ? "https://dropuistudio.onrender.com" : "http://localhost:5173");

const formatNumber = (value) => {
  const n = Number(value) || 0;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
};

export default function Marketplace() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("components");
  const [components, setComponents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [componentsRes, projectsRes] = await Promise.allSettled([
        getPopularComponents(),
        getMarketplaceProjects(),
      ]);

      if (componentsRes.status === "fulfilled") {
        setComponents(componentsRes.value.components || []);
      }
      if (projectsRes.status === "fulfilled") {
        setProjects(projectsRes.value.projects || []);
      }

      if (
        componentsRes.status === "rejected" &&
        projectsRes.status === "rejected"
      ) {
        throw componentsRes.reason || projectsRes.reason;
      }
      if (componentsRes.status === "rejected") setError("Component listings are unavailable.");
      if (projectsRes.status === "rejected") setError("Project listings are unavailable.");
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || "Could not load marketplace data";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredComponents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return components;
    return components.filter((component) =>
      [
        component.name,
        component.label,
        component.category,
        component.description,
        component.marketplace?.title,
        ...(component.tags || []),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [components, search]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((project) =>
      [project.name, project.description, ...(project.tags || [])]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [projects, search]);

  const totals = useMemo(
    () => ({
      components: components.length,
      projects: projects.length,
      downloads: components.reduce((sum, item) => sum + (item.downloads || 0), 0),
      views: components.reduce((sum, item) => sum + (item.views || 0), 0),
    }),
    [components, projects]
  );

  const copyId = async (value, event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(value);
      setTimeout(() => setCopiedId(null), 1500);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="relative min-h-full overflow-hidden bg-[#050505] p-4 font-sans text-white sm:p-6 lg:p-10">
      <div className="pointer-events-none absolute right-[-10%] top-[-20%] h-[480px] w-[480px] rounded-full bg-emerald-500/10 mix-blend-screen blur-[150px]" />
      <div className="pointer-events-none absolute bottom-[-20%] left-[-10%] h-[420px] w-[420px] rounded-full bg-purple-600/10 mix-blend-screen blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              <Store className="h-3.5 w-3.5" />
              Marketplace
            </div>
            <h1 className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              Published library
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/40">
              Everything the community can discover — published components and public marketplace
              projects.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/components/new"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              <Sparkles className="h-4 w-4" />
              New Component
            </Link>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Published components", value: totals.components, icon: Boxes, color: "text-purple-300" },
            { label: "Marketplace projects", value: totals.projects, icon: Folder, color: "text-blue-300" },
            { label: "Total downloads", value: formatNumber(totals.downloads), icon: Download, color: "text-emerald-300" },
            { label: "Total views", value: formatNumber(totals.views), icon: Eye, color: "text-amber-300" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white/40">{stat.label}</span>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs + search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-fit rounded-2xl border border-white/[0.06] bg-white/[0.02] p-1">
            {[
              { id: "components", label: `Components (${components.length})` },
              { id: "projects", label: `Projects (${projects.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  tab === item.id
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-white/45 hover:text-white/80"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === "components" ? "Search components..." : "Search projects..."}
              className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/25 transition focus:border-purple-500/30 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </span>
            <button
              type="button"
              onClick={load}
              className="rounded-lg border border-red-400/20 px-3 py-1 text-xs font-medium hover:bg-red-500/10"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-white/[0.06] bg-white/[0.02] py-24">
            <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
            <p className="text-sm text-white/40">Loading marketplace...</p>
          </div>
        ) : tab === "components" ? (
          filteredComponents.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredComponents.map((component) => (
                <article
                  key={component._id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0a0a0c]/80 transition hover:border-white/[0.14] hover:shadow-[0_16px_50px_rgba(0,0,0,0.45)]"
                >
                  <div className="relative flex aspect-video items-center justify-center overflow-hidden border-b border-white/[0.05] bg-[#050505]">
                    {component.thumbnail ? (
                      <img
                        src={component.thumbnail}
                        alt={component.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-white/20">
                        <Boxes className="h-9 w-9" />
                        <span className="text-[10px] font-semibold uppercase tracking-widest">
                          No preview
                        </span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                      v{component.version || "1.0.0"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="truncate text-lg font-bold text-white/90 group-hover:text-white">
                          {component.marketplace?.title || component.name}
                        </h3>
                        <span className="shrink-0 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-white/45">
                          {component.category || "Uncategorized"}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/40">
                        {component.marketplace?.description ||
                          component.description ||
                          "No description provided yet."}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center gap-4 text-xs text-white/35">
                      <span className="flex items-center gap-1">
                        <Download className="h-3.5 w-3.5" />
                        {formatNumber(component.downloads)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {formatNumber(component.views)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 border-t border-white/[0.05] pt-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/components/edit/${component._id}`)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/[0.09] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={(event) => copyId(component.slug || component._id, event)}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2 text-white/50 transition hover:bg-white/[0.08] hover:text-white"
                        title="Copy slug"
                      >
                        {copiedId === (component.slug || component._id) ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Boxes}
              title={search ? "No components match your search" : "No published components yet"}
              hint={
                search
                  ? "Try a different keyword."
                  : "Publish a component from the Components page and it will show up here."
              }
            />
          )
        ) : filteredProjects.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => {
              const id = project.projectId || project._id;
              return (
                <article
                  key={project._id || id}
                  className="flex flex-col gap-4 rounded-3xl border border-white/[0.06] bg-[#0a0a0c]/80 p-5 transition hover:border-white/[0.14]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10">
                      <Folder className="h-5 w-5 text-blue-300" />
                    </div>
                    <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white/45">
                      {project.type || "frontend"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white/90">{project.name}</h3>
                    <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-white/40">
                      {project.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/35">
                    <span className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1 font-mono">
                      {id}
                    </span>
                    {project.owner?.username && <span>by {project.owner.username}</span>}
                    <span>{formatNumber(project.views)} views</span>
                  </div>

                  <div className="mt-auto flex items-center gap-2 border-t border-white/[0.05] pt-4">
                    <a
                      href={`${CLIENT_URL}/builder?project=${encodeURIComponent(id)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/[0.09] hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open in Builder
                    </a>
                    <button
                      type="button"
                      onClick={(event) => copyId(id, event)}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2 text-white/50 transition hover:bg-white/[0.08] hover:text-white"
                      title="Copy project id"
                    >
                      {copiedId === id ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Folder}
            title={search ? "No projects match your search" : "No marketplace projects yet"}
            hint={
              search
                ? "Try a different keyword."
                : "Mark a project as public and marketplace-enabled from the DropUI builder to list it here."
            }
          />
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-white/[0.08] bg-white/[0.015] px-6 py-20 text-center">
      <Icon className="mb-1 h-10 w-10 text-white/15" />
      <h3 className="text-base font-semibold text-white/70">{title}</h3>
      <p className="max-w-md text-sm text-white/35">{hint}</p>
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.elementType,
  title: PropTypes.string,
  hint: PropTypes.string,
};
