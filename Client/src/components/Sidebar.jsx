import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Heading, Type, AlignLeft, MousePointer2, Image, TextCursorInput, Link, List, Minus, Square, PanelLeft, Mail, Boxes, Search, Plus } from "lucide-react";
import { useBuilderStore } from "../store/useBuilderStore";
import { canNest, flatten, makeNode, starter } from "../utils/studio";
import { Skeleton } from "./LoadingSkeleton";

const icons = { Heading, Text: Type, Paragraph: AlignLeft, Button: MousePointer2, Image, Input: TextCursorInput, Link, List, Divider: Minus, Container: Square, Sidebar: PanelLeft, ContactForm: Mail };

function Tool({ item, add }) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: `tool:${item.type}`, data: item });
  const Icon = icons[item.type] || Boxes;
  return <button ref={setNodeRef} {...attributes} {...listeners} onClick={() => add(makeNode(item))}
    className="tile" title={`Add ${item.label}`}>
    <Icon size={21} strokeWidth={1.6}/><span>{item.label}</span>
  </button>;
}

function Layers({ node, select }) {
  const active = useBuilderStore(s => s.selectedId === node.id);
  return <div>
    <button className="layer" aria-pressed={active} onClick={() => select(node.id)}>
      <Square size={13}/>{node.id === "root" ? "Page" : node.props?.text || node.label || node.type}
    </button>
    <div className="ml-3 border-l border-slate-200 pl-1">
      {node.children?.map(child => <Layers key={child.id} node={child} select={select}/>)}
    </div>
  </div>;
}

export default function Sidebar({ registry, loading, close }) {
  const [tab, setTab] = useState("Elements");
  const [query, setQuery] = useState("");
  const { tree, selectedId, addComponent, selectComponent } = useBuilderStore();
  const selected = flatten(tree).find(n => n.id === selectedId);
  const parent = selected && canNest(selected) ? selected : tree;
  function add(node) {
    addComponent(parent.id, node);
    close();
  }
  const matches = registry.filter(c => c.label.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <div className="tabs">{["Elements", "Layouts", "Layers"].map(name =>
      <button key={name} aria-pressed={name === tab} onClick={() => setTab(name)}>{name}</button>)}</div>
    {tab === "Layers" && <Layers node={tree} select={id => { selectComponent(id); close(); }}/>}
    {tab === "Layouts" && <>
      <p className="hint">Insert an editable section</p>
      {["landing", "portfolio", "contact"].map(kind => <button key={kind} className={`layout-card ${kind}`} onClick={() => add(starter(kind))}>
        <span>{kind === "landing" ? "Landing page" : kind === "portfolio" ? "Portfolio" : "Contact page"}</span>
        <Plus size={18}/>
      </button>)}
    </>}
    {tab === "Elements" && <>
      <label className="search-box"><Search size={16}/><input placeholder="Search elements" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <p className="hint">Click to add to {parent.id === "root" ? "page" : parent.type}, or drag onto the canvas.</p>
      {loading && <div role="status" aria-label="Loading components" className="grid grid-cols-2 gap-2"><Skeleton className="h-[68px]"/><Skeleton className="h-[68px]"/></div>}
      {["Registry", "Basics"].map(group => {
        const items = matches.filter(item => Boolean(item.remote) === (group === "Registry"));
        return items.length > 0 && <section key={group}>
          <h3>{group}</h3>
          <div className="grid grid-cols-2 gap-2">{items.map(item => <Tool key={item.type} item={item} add={add}/>)}</div>
        </section>;
      })}
      {!loading && !matches.length && <p className="hint">No matching elements.</p>}
    </>}
  </>;
}
