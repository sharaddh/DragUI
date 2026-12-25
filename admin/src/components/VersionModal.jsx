import { useState } from "react";
import { GitCommit, Loader2 } from "lucide-react";

export default function VersionModal({ open, onClose, onSave }) {
  const [changelog, setChangelog] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const ok = await onSave(changelog);
      if (ok !== false) {
        setChangelog("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#0a0a0c] p-6 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-purple-500/20 bg-purple-500/10">
            <GitCommit className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Commit Version</h2>
            <p className="text-xs text-white/40">Log your changes for this component release.</p>
          </div>
        </div>

        <textarea
          value={changelog}
          placeholder="e.g., Added variant prop, fixed padding bug..."
          onChange={(e) => setChangelog(e.target.value)}
          rows={5}
          className="mb-6 w-full resize-none rounded-xl border border-white/[0.08] bg-[#050505] p-4 text-sm text-white placeholder-white/30 transition-all focus:border-purple-500/50 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl px-4 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-2 text-sm font-semibold text-black transition-all hover:bg-zinc-200 active:scale-95 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Release
          </button>
        </div>
      </div>
    </div>
  );
}
