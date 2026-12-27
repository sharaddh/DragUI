import PropTypes from "prop-types";
import {
  Save,
  Upload,
  Rocket,
  Lock,
  Unlock,
  Edit2,
  ArrowLeft,
  Loader2,
} from "lucide-react";

export default function ComponentToolbar({
  onSave,
  onVersion,
  onLock,
  onPublish,
  onBack,
  isLocked = false,
  isSaving = false,
  isPublishing = false,
  componentName = "",
  onNameChange = () => {},
  status = "draft",
}) {
  const published = status === "published";

  return (
    <div className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/[0.05] bg-[#0a0a0c] px-4 py-2 font-sans">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-2 text-white/50 transition hover:bg-white/[0.06] hover:text-white"
          title="Back to components"
          aria-label="Back to components"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-purple-600">
          <div className="h-2 w-2 rounded-full bg-white" />
        </div>

        <div className="group flex min-w-0 items-center gap-1">
          <input
            disabled={isSaving || isPublishing}
            value={componentName}
            onChange={(e) => onNameChange(e.target.value.replace(/[^a-zA-Z0-9-]/g, ""))}
            placeholder="ComponentName"
            className="w-36 truncate rounded px-1.5 py-0.5 text-sm font-semibold text-white transition-all hover:bg-white/[0.05] focus:outline-none focus:ring-1 focus:ring-purple-500/50 sm:w-48"
          />
          <Edit2 className="h-3.5 w-3.5 shrink-0 text-white/30 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>

        <span
          className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-flex ${
            published
              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
              : "border-white/[0.08] bg-white/[0.03] text-white/45"
          }`}
        >
          {status || "draft"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isSaving || isPublishing} onClick={onLock}
          className="flex items-center gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-1.5 text-sm font-medium text-white/50 transition hover:bg-white/[0.05] hover:text-white"
        >
          {isLocked ? (
            <Lock className="h-4 w-4 text-yellow-500" />
          ) : (
            <Unlock className="h-4 w-4" />
          )}
          {isLocked ? "Locked" : "Unlocked"}
        </button>

        <div className="mx-1 hidden h-6 w-px bg-white/[0.1] sm:block" />

        <button
          type="button"
          disabled={isSaving || isPublishing} onClick={onVersion}
          className="flex items-center gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-1.5 text-sm font-medium text-white/70 transition hover:bg-white/[0.05] hover:text-white"
        >
          <Upload className="h-4 w-4" />
          Version
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={isSaving || isPublishing}
          className="flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20 disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isSaving ? "Saving..." : "Save"}
        </button>

        <button
          type="button"
          onClick={onPublish}
          disabled={published || isPublishing || isSaving}
          className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-1.5 text-sm font-medium text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPublishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Rocket className="h-4 w-4" />
          )}
          {published ? "Published" : isPublishing ? "Publishing..." : "Publish"}
        </button>
      </div>
    </div>
  );
}

ComponentToolbar.propTypes = {
  onSave: PropTypes.func,
  onVersion: PropTypes.func,
  onLock: PropTypes.func,
  onPublish: PropTypes.func,
  onBack: PropTypes.func,
  isLocked: PropTypes.bool,
  isSaving: PropTypes.bool,
  isPublishing: PropTypes.bool,
  componentName: PropTypes.string,
  onNameChange: PropTypes.func,
  status: PropTypes.string,
};
