import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Monitor, Tablet, Smartphone } from "lucide-react";

import MarketplaceSettings from "../components/MarketplaceSettings";
import MonacoEditor from "../components/MonacoEditor";
import AssetManager from "../components/AssetManager";
import PreviewPanel from "../components/PreviewPanel";
import FileExplorer from "../components/FileExplorer";
import VersionModal from "../components/VersionModal";
import ComponentToolbar from "../components/ComponentToolbar";
import PropertyBuilder from "../components/PropertyBuilder";

import { createVersion } from "../api/versionApi";
import {
  getComponent,
  createComponent,
  updateComponent,
  publishComponent,
  lockComponent,
  unlockComponent,
} from "../api/componentApi";

const DEFAULT_CODE = `export default function Component() {\n  return (\n    <div className="p-6 text-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">\n      <h2 className="text-xl font-bold dark:text-white">Hello World</h2>\n    </div>\n  );\n}`;

export default function ComponentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isFetching, setIsFetching] = useState(Boolean(id));
  const [versionOpen, setVersionOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState("draft");
  const [deviceMode, setDeviceMode] = useState("desktop");
  const [frameWidth, setFrameWidth] = useState("100%");

  const [draft, setDraft] = useState({
    activeFile: "Component.jsx",
    files: [{ name: "Component.jsx", code: DEFAULT_CODE }],
    properties: [],
    assets: [],
    marketplace: { title: "", description: "", tags: [] },
    category: "components",
    description: "",
  });

  const currentFile = useMemo(
    () => draft.files.find((f) => f.name === draft.activeFile) || draft.files[0],
    [draft.files, draft.activeFile]
  );

  useEffect(() => {
    if (!id) {
      setIsFetching(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsFetching(true);
      try {
        const response = await getComponent(id);
        if (cancelled) return;
        const data = response?.component || response?.data?.component || response;

        if (data && data.name) {
          setDraft((prev) => ({
            ...prev,
            activeFile: `${data.name}.jsx`,
            files: [{ name: `${data.name}.jsx`, code: data.code || DEFAULT_CODE }],
            properties: Array.isArray(data.props) ? data.props : [],
            assets: Array.isArray(data.assets) ? data.assets : [],
            marketplace: {
              title: data.marketplace?.title || "",
              description: data.marketplace?.description || "",
              tags: data.marketplace?.tags || [],
            },
            category: data.category || "components",
            description: data.description || "",
          }));
          setLocked(Boolean(data.lockedBy));
          setStatus(data.status || "draft");
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(error?.response?.data?.message || "Failed to load component");
        }
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (deviceMode === "desktop") setFrameWidth("100%");
    else if (deviceMode === "tablet") setFrameWidth("768px");
    else if (deviceMode === "mobile") setFrameWidth("375px");
  }, [deviceMode]);

  const updateDraft = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateCode = (code) => {
    setDraft((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.name === prev.activeFile ? { ...f, code: code || "" } : f
      ),
    }));
  };

  const handleRename = (newName) => {
    const safeName = (newName || "Untitled").slice(0, 64) || "Untitled";
    const newFileName = `${safeName}.jsx`;

    setDraft((prev) => ({
      ...prev,
      activeFile: newFileName,
      files: prev.files.map((f) =>
        f.name === prev.activeFile ? { ...f, name: newFileName } : f
      ),
    }));
  };

  const cleanName = () => {
    const raw = draft.activeFile.replace(/\.jsx$/i, "").trim() || "Untitled";
    return raw.replace(/[^a-zA-Z0-9-_ ]/g, "") || "Untitled";
  };

  const buildPayload = () => ({
    name: cleanName(),
    label: cleanName(),
    code: currentFile?.code || "",
    props: draft.properties || [],
    assets: draft.assets || [],
    marketplace: draft.marketplace || {},
    category: draft.category || "components",
    type: "frontend",
    description: draft.description || draft.marketplace?.description || "",
  });

  const handleSave = async () => {
    if (!currentFile) {
      toast.error("Nothing to save");
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload();

      if (id) {
        const response = await updateComponent(id, payload);
        const updated = response?.component || response?.data?.component;
        if (updated?.status) setStatus(updated.status);
        if (updated?.lockedBy !== undefined) setLocked(Boolean(updated.lockedBy));
        toast.success("Component saved");
      } else {
        const response = await createComponent(payload);
        const created = response?.component || response?.data?.component;
        const newId = created?._id || response?._id;
        toast.success("Component created");
        if (newId) {
          navigate(`/components/edit/${newId}`, { replace: true });
        } else {
          navigate("/components");
        }
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!id) {
      toast.error("Save the component before publishing");
      return;
    }
    if (status === "published") return;

    setPublishing(true);
    try {
      const response = await publishComponent(id);
      const updated = response?.component || response?.data?.component;
      setStatus(updated?.status || "published");
      toast.success("Component published to the registry");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Publish failed");
    } finally {
      setPublishing(false);
    }
  };

  const handleLock = async () => {
    if (!id) {
      toast.error("Save the component before locking");
      return;
    }
    try {
      if (locked) {
        await unlockComponent(id);
        setLocked(false);
        toast.success("Component unlocked");
      } else {
        await lockComponent(id);
        setLocked(true);
        toast.success("Component locked");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update lock");
    }
  };

  const handleVersionSave = async (changelog) => {
    if (!id) {
      toast.error("Save the component before creating a version");
      return false;
    }
    try {
      await createVersion(id, changelog || "Saved from editor");
      toast.success("Version saved");
      setVersionOpen(false);
      return true;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not save version");
      return false;
    }
  };

  if (isFetching) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-[#050505] text-white">
        <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-white/10 border-t-purple-500" />
        <p className="text-xs font-medium uppercase tracking-widest text-white/50">
          Loading Workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#050505] font-sans text-white">
      <ComponentToolbar
        onSave={handleSave}
        onVersion={() => setVersionOpen(true)}
        onLock={handleLock}
        onPublish={handlePublish}
        onBack={() => navigate("/components")}
        componentName={draft.activeFile.replace(/\.jsx$/i, "")}
        onNameChange={handleRename}
        isLocked={locked}
        isSaving={saving}
        isPublishing={publishing}
        status={status}
      />

      <div className="flex flex-1 select-none overflow-hidden">
        <aside className="hidden w-60 shrink-0 overflow-y-auto bg-[#0a0a0c] md:block">
          <FileExplorer
            files={draft.files}
            assets={draft.assets}
            selected={draft.activeFile}
            setSelected={(name) => updateDraft("activeFile", name)}
          />
        </aside>

        <main className="relative z-10 flex min-w-0 flex-1 flex-col bg-[#050505]">
          <MonacoEditor code={currentFile?.code || ""} setCode={updateCode} />
        </main>

        <aside
          style={{ width: "min(430px, 38vw)" }}
          className="hidden min-w-0 shrink-0 flex-col divide-y divide-white/[0.05] bg-[#0a0a0c] lg:flex"
        >
          <div className="relative flex flex-1 flex-col bg-[#111113]">
            <div className="z-10 flex w-full shrink-0 items-center justify-between border-b border-white/[0.05] bg-[#0a0a0c] px-4 py-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/40">
                Responsive Viewport
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.05] bg-white/[0.03] p-1">
                {["desktop", "tablet", "mobile"].map((mode) => {
                  const Icon =
                    mode === "desktop" ? Monitor : mode === "tablet" ? Tablet : Smartphone;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDeviceMode(mode)}
                      className={`rounded-md p-1.5 transition-all ${
                        deviceMode === mode
                          ? "bg-purple-600 text-white"
                          : "text-white/40 hover:text-white"
                      }`}
                      title={mode}
                      aria-label={`${mode} preview`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-[#08080a] p-4">
              <div
                style={{ width: frameWidth }}
                className="relative h-full min-h-[260px] max-w-full overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-white/10 transition-all duration-200"
              >
                <PreviewPanel code={currentFile?.code || ""} assets={draft.assets} />
              </div>
            </div>
          </div>

          <div className="flex max-h-[45%] flex-col gap-6 divide-y divide-white/[0.05] overflow-y-auto bg-[#0a0a0c] p-6">
            <div className="text-white [&_input]:border-white/[0.08] [&_input]:bg-white/[0.03] [&_input]:text-white [&_select]:border-white/[0.08] [&_select]:bg-white/[0.03] [&_select]:text-white [&_textarea]:border-white/[0.08] [&_textarea]:bg-white/[0.03] [&_textarea]:text-white">
              <PropertyBuilder
                propsData={draft.properties}
                setPropsData={(data) => updateDraft("properties", data)}
              />
            </div>

            <div className="pt-6">
              <AssetManager
                assets={draft.assets}
                setAssets={(data) => updateDraft("assets", data)}
              />
            </div>

            <div className="pt-6">
              <MarketplaceSettings
                marketplace={draft.marketplace}
                setMarketplace={(data) => updateDraft("marketplace", data)}
              />
            </div>
          </div>
        </aside>
      </div>

      <VersionModal
        open={versionOpen}
        onClose={() => setVersionOpen(false)}
        onSave={handleVersionSave}
      />
    </div>
  );
}
