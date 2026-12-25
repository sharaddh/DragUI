import { useEffect, useRef, useState } from "react";
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, pointerWithin } from "@dnd-kit/core";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Undo2, Redo2, Monitor, Tablet, Smartphone, Eye, X, Plus, SlidersHorizontal, Copy, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { useBuilderStore } from "../store/useBuilderStore";
import { useRegistry } from "../hooks/useRegistry";
import { useAppearance } from "../hooks/useAppearance";
import { getProject } from "../api/projects";
import { makeNode, starter, flatten, PageContext } from "../utils/studio";
import Renderer from "../components/Renderer";
import Sidebar from "../components/Sidebar";
import SaveButton from "../components/SaveButton";
import ThemeSwitch from "../components/ThemeSwitch";
import { PageSkeleton } from "../components/LoadingSkeleton";
import PropertiesPanelAdvanced from "../components/PropertiesPanelAdvanced";
import "./studio.css";

const devices = [["Desktop", <Monitor size={16}/>, "100%"], ["Tablet", <Tablet size={16}/>, "768px"], ["Phone", <Smartphone size={16}/>, "390px"]];

export default function Builder() {
  const store = useBuilderStore();
  const { tree, projectName, selectedId, history, future, undo, redo, selectComponent, addComponent, deleteComponent, duplicateComponent, moveLayer } = store;
  const [params] = useSearchParams();
  const id = params.get("project");
  const layout = params.get("layout");
  const { registry, loading } = useRegistry();
  const [dark] = useAppearance();
  const [original, setOriginal] = useState(false);
  const [device, setDevice] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [preview, setPreview] = useState(false);
  const darkCanvas = dark && !preview && !original;
  const [drawer, setDrawer] = useState("");
  const [drag, setDrag] = useState("");
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const justCreated = useRef(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const dirty = saved && (saved.tree !== tree || saved.name !== projectName);

  useEffect(() => {
    if (id && justCreated.current === id) {
      justCreated.current = null;
      return;
    }
    let alive = true;
    const state = useBuilderStore.getState();
    const remember = () => {
      const current = useBuilderStore.getState();
      setSaved({ tree: current.tree, name: current.projectName, id });
    };
    state.resetProject();
    if (!id) {
      remember();
      if (["contact","portfolio","landing"].includes(layout)) {
        state.setProjectMeta({ name: { contact:"Contact page", portfolio:"Portfolio", landing:"Landing page" }[layout] });
        state.addComponent("root", starter(layout));
      }
      return;
    }
    getProject(id).then(({ data }) => {
      if (!alive) return;
      const p = data.project;
      state.replaceTree(p.design, { projectId: p.projectId, name: p.name, description: p.description, isPublic: p.isPublic, isMarketplace: p.isMarketplace });
      remember();
    }).catch(() => { if (alive) setError(id); });
    return () => { alive = false; };
  }, [id, layout]);

  useEffect(() => {
    const leave = e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    const key = e => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") { setDrawer(""); setPreview(false); selectComponent(null); }
      if (preview || e.target.closest("input,textarea,select,[contenteditable]")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
      if (selectedId && ["Backspace", "Delete"].includes(e.key)) deleteComponent(selectedId);
      if (selectedId && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateComponent(selectedId);
      }
    };
    window.addEventListener("beforeunload", leave);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("beforeunload", leave);
      window.removeEventListener("keydown", key);
    };
  }, [dirty, selectedId, preview, undo, redo, deleteComponent, duplicateComponent, selectComponent]);

  if (error && error === id) return <main className="ui-shell grid place-content-center gap-4">
    Could not open this project.<Link to="/projects">← Projects</Link>
  </main>;
  if (!saved || (id && id !== store.currentProjectId && id !== saved.id)) return <PageSkeleton studio/>;
  const selected = flatten(tree).find(n => n.id === selectedId);
  const close = () => setDrawer("");
  return <div className={`studio ${preview ? "preview" : ""}`}>
    <header className="studio-top">
      <Link className="tool" to="/projects" title="Projects" onClick={e => {
        if (dirty && !confirm("Leave without saving changes?")) e.preventDefault();
      }}><ArrowLeft size={18}/></Link>
      <b className="wide text-sm">DropUI</b>
      <input className="project-name" aria-label="Project name" maxLength={100} placeholder="Untitled" value={projectName}
        onChange={e => store.setProjectMeta({ name: e.target.value })}/>
      <small className="wide hint">{dirty ? "Unsaved changes" : store.isPublic ? "Live" : "Private"}</small>
      <div className="flex-1"/>
      <ThemeSwitch/>
      <button className="tool" title={preview ? "Edit" : "Preview"} onClick={() => { close(); setPreview(!preview); }}>
        {preview ? <X size={16}/> : <Eye size={16}/>}<span className="wide">{preview ? "Edit" : "Preview"}</span>
      </button>
      <SaveButton dirty={dirty} onSaved={(tree, name, projectId) => {
        if (!id) justCreated.current = projectId;
        setSaved({ tree, name, id: projectId });
      }}/>
    </header>
    <DndContext sensors={sensors} collisionDetection={pointerWithin}
      onDragStart={({active}) => setDrag(active.data.current.label)}
      onDragCancel={() => setDrag("")}
      onDragEnd={({active, over}) => {
        setDrag("");
        if (over) { addComponent(over.id, makeNode(active.data.current)); close(); }
      }}>
      {drawer && <button className="drawer-mask" aria-label="Close panel" onClick={close}/>}
      {!preview && <aside className={`palette chrome ${drawer === "add" ? "open" : ""}`}>
        <Sidebar registry={registry} loading={loading} close={close}/>
      </aside>}
      <main className="stage">
        <div className="stage-tools">
          {!preview && <>
            <button className="tool mobile" title="Elements" onClick={() => setDrawer("add")}><Plus size={18}/></button>
            <button className="tool" title="Undo" disabled={!history.length} onClick={undo}><Undo2 size={16}/></button>
            <button className="tool" title="Redo" disabled={!future.length} onClick={redo}><Redo2 size={16}/></button>
          </>}
          <div className="tabs mx-auto">{devices.map(([name, icon], i) =>
            <button title={name} key={name} aria-pressed={device === i} onClick={() => setDevice(i)}>{icon}</button>)}</div>
          <select aria-label="Zoom" value={zoom} onChange={e => setZoom(Number(e.target.value))}>
            {[50,75,90,100,125,150].map(n => <option key={n} value={n}>{n}%</option>)}
          </select>
          {!preview && <button className="tool mobile" title="Properties" onClick={() => setDrawer("edit")}><SlidersHorizontal size={16}/></button>}
        </div>
        <div className="desk">
          <div style={{width: devices[device][2], zoom: zoom / 100}} className="paper">
            {!preview && <div className="page-label"><span>Page 01</span>
              {dark && <button onClick={() => setOriginal(!original)} title="Only changes your editor view">{original ? "Use dark canvas" : "Show actual colors"}</button>}
              <span>{devices[device][0]}</span></div>}
            <PageContext.Provider value={{ editing: !preview, registry, darkCanvas, loading }}>
              <div className={`artboard ${preview ? "" : "editable"} ${darkCanvas ? "editing" : ""}`} onClickCapture={e => {
                if (preview) return;
                e.preventDefault();
                e.stopPropagation();
                selectComponent(e.target.closest("[data-layer]")?.dataset.layer || null);
              }}>
                <Renderer node={tree}/>
              </div>
            </PageContext.Provider>
            {!tree.children?.length && !preview && !drag && <div className="starter" style={dark && original ? { "--ink":"#18181d","--quiet":"#676771" } : undefined}>
              <div className="starter-icon"><Plus size={22}/></div>
              <h2>Start your design</h2>
              <p>Drop an element here or start with a layout.</p>
              <div className="flex flex-wrap justify-center gap-2">{["landing","portfolio","contact"].map(kind =>
                <button key={kind} className="tool capitalize" onClick={() => addComponent("root", starter(kind))}>{kind}</button>)}</div>
            </div>}
          </div>
        </div>
      </main>
      {!preview && <aside className={`inspector chrome ${drawer === "edit" ? "open" : ""}`}>
        {selected && selected.id !== "root" && <div className="layer-tools">
          <button className="tool" title="Move up" onClick={() => moveLayer(selectedId,-1)}><ArrowUp size={16}/></button>
          <button className="tool" title="Move down" onClick={() => moveLayer(selectedId,1)}><ArrowDown size={16}/></button>
          <button className="tool" title="Duplicate" onClick={() => duplicateComponent(selectedId)}><Copy size={16}/></button>
          <button className="tool" title="Delete" onClick={() => deleteComponent(selectedId)}><Trash2 size={16}/></button>
        </div>}
        <PropertiesPanelAdvanced/>
      </aside>}
      <DragOverlay>{drag && <div className="tool primary">{drag}</div>}</DragOverlay>
    </DndContext>
  </div>;
}
