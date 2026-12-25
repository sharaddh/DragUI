import { createElement, useContext, useState, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import { components } from "../DropUi";
import { STYLE_FIELDS } from "../utils/registry";
import { canNest, PageContext } from "../utils/studio";
import { useBuilderStore } from "../store/useBuilderStore";
import RuntimeComponent from "./RuntimeComponent";
import { Skeleton } from "./LoadingSkeleton";
import API from "../api";

const builtins = new Map(Object.entries(components));
// Adapt built-in defaults only in the editor. The stored design is unchanged.
const canvasColors = new Map([
  ["#ffffff", "#141417"], ["#0f172a", "#f5f5f7"], ["#334155", "#d6d6df"], ["#475569", "#b9b9c5"],
  ["#e1daff", "#30284f"], ["#251946", "#d4c7ff"],
  ["#bdf5d0", "#142e28"], ["#142f29", "#a7eacb"],
  ["#ffe5c6", "#36241f"], ["#733a18", "#ffc79b"],
]);

function ContactForm({ node, projectId }) {
  const [state, setState] = useState("");
  const { title, submitLabel, success } = node.props;
  async function send(event) {
    event.preventDefault();
    if (!projectId) return setState("Preview only. Publish to collect messages.");
    const form = event.currentTarget;
    setState("sending");
    try {
      await API.post(`/projects/${projectId}/submissions`, {
        ...Object.fromEntries(new FormData(form)), formId: node.id,
      });
      form.reset();
      setState("sent");
    } catch (err) {
      setState(err.response?.data?.message || "Could not send. Please try again.");
    }
  }
  return <form onSubmit={send} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-900">
    <strong className="text-lg">{title}</strong>
    <label>Email<input name="email" type="email" required maxLength={254} className="mt-1 block w-full rounded-lg border border-slate-300 p-2"/></label>
    <label>Message<textarea name="message" required maxLength={2000} rows={3} className="mt-1 block w-full rounded-lg border border-slate-300 p-2"/></label>
    <button disabled={state === "sending"} className="rounded-lg bg-slate-900 p-3 text-white">{state === "sending" ? "Sending…" : submitLabel}</button>
    {state && state !== "sending" && <p role="status">{state === "sent" ? success || "Sent" : state}</p>}
  </form>;
}

export default function Renderer({ node }) {
  const { editing, registry, projectId, darkCanvas, loading } = useContext(PageContext);
  const selected = useBuilderStore(s => editing && s.selectedId === node.id);
  const root = node.id === "root";
  const { setNodeRef, isOver } = useDroppable({ id: node.id, disabled: !editing || !(root || canNest(node)) });
  const ref = useCallback(el => {
    if (el && editing) el.dataset.layer = node.id;
    else if (el) delete el.dataset.layer;
    setNodeRef(el);
  }, [editing, node.id, setNodeRef]);
  const props = node.props || {};
  const style = { ...props.style };
  for (const key of [...STYLE_FIELDS, "border", "alignContent", "gridTemplateColumns", "objectFit"]) {
    if (props[key] !== undefined) style[key] = props[key];
  }
  if (root) style.minHeight = editing ? "600px" : "100dvh";
  if (darkCanvas) {
    if (root || canNest(node)) style.backgroundColor = canvasColors.get(style.backgroundColor) ?? style.backgroundColor;
    if (style.color !== "#ffffff") style.color = canvasColors.get(style.color) ?? style.color;
  }
  if (selected || isOver) style.outline = `2px solid ${isOver ? "#0891b2" : "#7054ed"}`;
  const base = { ref, style, className: props.className };
  if (node.type === "ContactForm") {
    return <div {...base} style={{ width: "100%", maxWidth: "480px", ...style }}>
      <ContactForm node={node} projectId={projectId}/>
    </div>;
  }
  const Comp = builtins.get(node.type);
  if (!Comp && !root && !canNest(node)) {
    // Project JSON can come from any user. Only execute code from the published admin registry.
    const entry = registry.find(c => c.remote && (c.type === node.type || c.name === node.type));
    if (loading && !entry) return <div {...base}><Skeleton className="h-24"/></div>;
    return <div {...base}>{entry
      ? <RuntimeComponent code={entry.template} props={props}/>
      : <span className="text-sm text-slate-500">{node.label || node.type} · Component unavailable</span>}
    </div>;
  }
  const children = node.children?.map(child => <Renderer node={child} key={child.id}/>);
  if (root || !Comp) return <div {...base}>{children}</div>;
  if (Comp === components.Link || (Comp === components.Button && props.href)) {
    const href = /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(props.href) ? props.href : undefined;
    return <a {...base} href={editing ? undefined : href}>{props.text}</a>;
  }
  const { text, level, label, placeholder, type, src, alt, items, ordered } = props;
  const content = Comp === components.Button ? { text } : { text, level, label, placeholder, type, src, alt, items, ordered };
  return createElement(Comp, { ...base, ...content }, children);
}
