import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Box, Plus, Search, RefreshCw, Trash2 } from "lucide-react";
import api from "../api/axios";

const states = ["draft", "published", "archived"];
const actions = {
  publish: "Publish", draft: "Move to draft", archive: "Archive",
  clone: "Duplicate", delete: "Delete"
};

export default function Components() {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  const q = params.get("q") || "";
  const status = params.get("status") || "";
  const sort = params.get("sort") || "updated";
  const page = Math.max(1, parseInt(params.get("page"), 10) || 1);
  const limit = 12;
  const pages = Math.max(1, Math.ceil(total / limit));

  function change(key, value) {
    const next = new URLSearchParams(params);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        const {data} = await api.get("/components", {
          params: {q, page, limit, status, sort, summary: 1}, signal: controller.signal
        });
        if (controller.signal.aborted) return;
        setRows(data.components);
        setTotal(data.pagination.total);
        if (page > Math.max(1, data.pagination.pages)) {
          setParams(prev => {
            prev.set("page", Math.max(1, data.pagination.pages));
            return prev;
          }, {replace:true});
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(err.response?.data?.message || "Could not load components.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, q ? 250 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [q, status, sort, page, refresh, setParams]);

  async function apply() {
    if (busy || !pending) return;
    const {item, action} = pending;
    const url = "/components/" + item._id;
    setBusy(true);
    try {
      if (action === "delete") await api.delete(url);
      else if (action === "clone") await api.post(url + "/clone");
      else await api.patch(url + "/" + action);
      toast.success(action === "clone" ? "Draft copy created" : action === "delete" ? "Component deleted" : "Status updated");
      dialog.current?.close();
      setRefresh(n => n + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Action failed. Please retry.");
      dialog.current?.close();
    } finally {
      setBusy(false);
    }
  }

  return <section className="workspace">
    <header className="page-heading">
      <div><h1>Components</h1><p>Manage drafts and releases in the registry.</p></div>
      <Link className="action primary" to="/components/new"><Plus size={17}/>New component</Link>
    </header>
    <div className="flex flex-wrap gap-2">
      <label className="action min-w-0 basis-full sm:flex-1">
        <Search size={16}/><input className="min-w-0 flex-1 outline-none" type="search" aria-label="Filter components"
          placeholder="Search names, slugs or categories" value={q} onChange={e => change("q", e.target.value)}/>
      </label>
      <select aria-label="Status" className="action capitalize" value={status} onChange={e => change("status", e.target.value)}>
        <option value="">All states</option>{states.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <select aria-label="Sort" className="action" value={sort} onChange={e => change("sort", e.target.value)}>
        <option value="updated">Recent edits</option><option value="name">Name A–Z</option>
        <option value="downloads">Downloads</option><option value="created">Newest</option>
      </select>
      <button className="action" aria-label="Refresh components" disabled={loading} onClick={() => setRefresh(n => n+1)}><RefreshCw size={15}/></button>
    </div>
    {error && <p role="alert" className="text-rose-300">{error} <button className="underline" onClick={() => setRefresh(n => n+1)}>Retry</button></p>}
    {loading ? <p role="status">Loading components…</p> : !rows.length ? !error && (
      <div className="panel p-10 text-center"><h2 className="mb-4">{q || status ? "No matching components" : "Your registry is empty"}</h2>
        {q || status ? <button className="action" onClick={() => setParams({})}>Clear filters</button> : <Link className="action" to="/components/new">Create a component</Link>}
      </div>
    ) : <>
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {rows.map(item => <article key={item._id} className="panel min-w-0 p-5">
          <div className="flex items-center gap-3">
            {item.thumbnail ? <img src={item.thumbnail} alt="" className="h-12 w-12 rounded-lg object-cover"/> : <Box className="shrink-0 text-violet-300"/>}
            <div className="min-w-0 flex-1">
              <Link className="block truncate font-semibold hover:text-violet-300" to={"/components/edit/"+item._id}>{item.name}</Link>
              <p className="truncate text-xs text-zinc-400">{item.category || "Uncategorized"} · v{item.version || "1.0.0"}</p>
            </div>
            <span className="badge" data-status={item.status}>{item.status}</span>
          </div>
          <p className="my-4 text-xs text-zinc-400">{item.downloads || 0} downloads · Updated {new Date(item.updatedAt).toLocaleDateString()}</p>
          <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
            <Link className="action primary" to={"/components/edit/"+item._id}>Edit</Link>
            <select aria-label={"Actions for "+item.name} className="action" value="" onChange={e => {
              setPending({item, action:e.target.value});
              dialog.current.showModal();
            }}>
              <option disabled value="">Actions</option>
              {Object.entries(actions).filter(([key]) => key !== ({draft:"draft",published:"publish",archived:"archive"})[item.status])
                .map(([key,label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
        </article>)}
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-300">
        <span>{total} results · Page {page} of {pages}</span>
        <div className="flex gap-2"><button className="action" disabled={page <= 1} onClick={() => change("page", page-1)}>Previous</button>
        <button className="action" disabled={page >= pages} onClick={() => change("page", page+1)}>Next</button></div>
      </footer>
    </>}
    <dialog ref={dialog} aria-labelledby="confirm-title" className="panel m-auto w-[min(90vw,420px)] p-6 text-white" onCancel={e => busy && e.preventDefault()}>
      <h2 id="confirm-title" className="break-words text-lg font-semibold">{actions[pending?.action]} · {pending?.item.name}?</h2>
      {pending?.action === "delete" && <p className="mt-3 text-rose-300">This permanently removes the component.</p>}
      <div className="mt-6 flex justify-end gap-2"><button disabled={busy} className="action" onClick={() => dialog.current.close()}>Cancel</button>
        <button disabled={busy} className="action primary" onClick={apply}>{pending?.action === "delete" && <Trash2 size={15}/>}{busy ? "Working…" : actions[pending?.action]}</button>
      </div>
    </dialog>
  </section>;
}
