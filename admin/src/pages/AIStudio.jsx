import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Sparkles,
  Wand2,
  Copy,
  Check,
  Code2,
  Eye,
  Save,
  Loader2,
  AlertCircle,
  Lightbulb,
  RotateCcw,
} from "lucide-react";

import { generateAIComponent } from "../api/aiApi";
import { createComponent } from "../api/componentApi";
import PreviewPanel from "../components/PreviewPanel";
import MonacoEditor from "../components/MonacoEditor";

const EXAMPLES = [
  "A glassmorphism pricing section with 3 plans and a highlighted popular tier",
  "A responsive hero section with badge, headline, subtext and two CTA buttons",
  "A login card with email/password fields, remember me and social buttons",
  "A stats strip with 4 metrics, icons and subtle glass cards",
];

const stripFence = (value) =>
  String(value || "")
    .trim()
    .replace(/^```(?:json|jsx|js|javascript|tsx|ts)?\s*/i, "")
    .replace(/```$/i, "")
    .trim();

function parseAIResponse(response) {
  if (response?.component?.code) {
    return {
      name: response.component.name || "GeneratedComponent",
      code: response.component.code,
      props: Array.isArray(response.component.props) ? response.component.props : [],
    };
  }

  let raw = response?.data;
  if (raw && typeof raw === "object" && raw.code) {
    return {
      name: raw.name || "GeneratedComponent",
      code: raw.code,
      props: Array.isArray(raw.props) ? raw.props : [],
    };
  }

  if (typeof raw === "string") {
    const cleaned = stripFence(raw);
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed === "object" && typeof parsed.code === "string") {
        return {
          name: parsed.name || "GeneratedComponent",
          code: parsed.code,
          props: Array.isArray(parsed.props) ? parsed.props : [],
        };
      }
    } catch {
      // Response was raw JSX instead of JSON.
    }
    return { name: "GeneratedComponent", code: cleaned, props: [] };
  }

  return null;
}

export default function AIStudio() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [view, setView] = useState("preview");
  const [copied, setCopied] = useState(false);

  const canGenerate = prompt.trim().length > 0 && !loading;

  const generate = useCallback(async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await generateAIComponent(prompt.trim());
      const parsed = parseAIResponse(response);
      if (!parsed || !parsed.code) {
        throw new Error("The model did not return component code. Try rephrasing your prompt.");
      }
      setResult(parsed);
      setView("preview");
      toast.success(`Generated ${parsed.name}`);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Generation failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [prompt, loading]);

  const handleKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      generate();
    }
  };

  const copyCode = async () => {
    if (!result?.code) return;
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const saveDraft = async () => {
    if (!result?.code || saving) return;
    setSaving(true);
    try {
      const payload = {
        name: result.name,
        label: result.name,
        code: result.code,
        props: result.props,
        category: "components",
        type: "frontend",
        description: `AI generated component from prompt: ${prompt.trim().slice(0, 200)}`,
        marketplace: {
          title: result.name,
          description: prompt.trim().slice(0, 300),
          tags: ["ai-generated"],
        },
      };
      const response = await createComponent(payload);
      const created = response?.component || response?.data?.component;
      if (!created?._id) {
        throw new Error("Component was created but no id was returned");
      }
      toast.success("Saved to registry as a draft");
      navigate(`/components/edit/${created._id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Could not save component");
    } finally {
      setSaving(false);
    }
  };

  const propCount = useMemo(() => result?.props?.length || 0, [result]);

  return (
    <div className="relative min-h-full overflow-hidden bg-[#050505] p-4 font-sans text-white sm:p-6 lg:p-10">
      <div className="pointer-events-none absolute left-[-10%] top-[-20%] h-[420px] w-[420px] rounded-full bg-purple-600/15 mix-blend-screen blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-20%] right-[-10%] h-[520px] w-[520px] rounded-full bg-blue-600/10 mix-blend-screen blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Studio
            </div>
            <h1 className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              Generate components with AI
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/40">
              Describe a UI pattern, preview it live, edit the code, and save it straight to the
              component registry.
            </p>
          </div>
          {result && (
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setError("");
              }}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white sm:self-auto"
            >
              <RotateCcw className="h-4 w-4" />
              New generation
            </button>
          )}
        </header>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
          {/* Prompt panel */}
          <section className="space-y-5 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-purple-300" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white/70">
                Describe your component
              </h2>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={8}
              placeholder="Create a glassmorphism pricing section with 3 plans..."
              className="w-full resize-none rounded-2xl border border-white/[0.06] bg-[#070709] p-4 text-sm leading-relaxed text-white placeholder-white/25 transition focus:border-purple-500/40 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
            />

            <div className="flex items-center justify-between text-[11px] text-white/30">
              <span>{prompt.trim().length} characters</span>
              <span>⌘ / Ctrl + Enter to generate</span>
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-white/40">
                <Lightbulb className="h-3.5 w-3.5 text-amber-300/80" />
                Try an example
              </p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((example, index) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-left text-xs leading-snug text-white/55 transition hover:border-purple-500/30 hover:bg-purple-500/10 hover:text-white"
                  >
                    {index + 1}. {example.length > 52 ? `${example.slice(0, 52)}…` : example}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={generate}
              disabled={!canGenerate}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(147,51,234,0.3)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating component...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Component
                </>
              )}
            </button>
          </section>

          {/* Result panel */}
          <section className="flex min-h-[520px] flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
            {!result ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/20 to-blue-500/10">
                  <Sparkles className="h-7 w-7 text-purple-300/80" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white/80">Your preview appears here</h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-white/35">
                    Write a prompt on the left and generate. You can switch between a live preview
                    and the generated JSX, then save the component to the registry.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] p-4 sm:px-5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-base font-semibold text-white">
                        {result.name}
                      </h2>
                      <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-white/50">
                        {propCount} prop{propCount === 1 ? "" : "s"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-white/35">AI generated · review before saving</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex rounded-xl border border-white/[0.06] bg-[#070709] p-1">
                      <button
                        type="button"
                        onClick={() => setView("preview")}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          view === "preview"
                            ? "bg-white/10 text-white"
                            : "text-white/45 hover:text-white/80"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setView("code")}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          view === "code"
                            ? "bg-white/10 text-white"
                            : "text-white/45 hover:text-white/80"
                        }`}
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        Code
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={copyCode}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2 text-white/55 transition hover:bg-white/[0.08] hover:text-white"
                      title="Copy code"
                      aria-label="Copy code"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[360px] flex-1 bg-[#08080a]">
                  {loading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#050505]/70 backdrop-blur-sm">
                      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-4 py-2 text-sm text-white/70">
                        <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
                        Re-generating...
                      </div>
                    </div>
                  )}
                  {view === "preview" ? (
                    <div className="h-[440px] w-full">
                      <PreviewPanel code={result.code} />
                    </div>
                  ) : (
                    <div className="h-[440px] w-full">
                      <MonacoEditor
                        code={result.code}
                        setCode={(code) =>
                          setResult((prev) => (prev ? { ...prev, code: code || "" } : prev))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <p className="text-xs text-white/35">
                    Saving creates a draft in the registry. You can publish it from the editor.
                  </p>
                  <button
                    type="button"
                    onClick={saveDraft}
                    disabled={saving || !result.code}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {saving ? "Saving..." : "Save to Registry"}
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
