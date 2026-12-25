import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Globe, Inbox, X, Save } from "lucide-react";
import { useBuilderStore } from "../store/useBuilderStore";
import { saveProject, updateProject } from "../api/projects";
import API from "../api";
import { copyText } from "../utils/clipboard";

export default function SaveButton({ onSaved, dirty }) {
  const { currentProjectId: id, projectName, tree, isPublic, isMarketplace, setProjectMeta } = useBuilderStore();
  const [, setParams] = useSearchParams();
  const dialog = useRef(null);
  const [panel, setPanel] = useState("");
  const [listed, setListed] = useState(isMarketplace);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [messages, setMessages] = useState(null);
  const url = `${location.origin}/p/${id}`;
  function open(name) {
    setListed(isMarketplace);
    setNotice("");
    setPanel(name);
    dialog.current.showModal();
  }
  useEffect(() => {
    if (panel !== "Inbox" || !id) return;
    let active = true;
    setMessages(null);
    API.get(`/projects/${id}/submissions`).then(({ data }) => {
      if (active) setMessages(data.submissions);
    }).catch(() => { if (active) setNotice("Could not load messages. Reopen the inbox to retry."); });
    return () => { active = false; };
  }, [panel, id]);
  async function save(publish = isPublic, marketplace = isMarketplace) {
    if (saving) return;
    const name = projectName.trim();
    if (!name) return setNotice("Enter a project name first.");
    if (publish && !tree.children?.length) return setNotice("Add an element before publishing.");
    setSaving(true);
    setNotice("");
    try {
      const body = { name, design: tree, isPublic: publish, isMarketplace: publish && marketplace };
      const { data } = id ? await updateProject(id, body) : await saveProject(body);
      const projectId = data.project.projectId;
      setProjectMeta({ projectId, isPublic: publish, isMarketplace: body.isMarketplace });
      onSaved(tree, projectName, projectId);
      if (!id) setParams({ project: projectId }, { replace: true });
      setNotice(publish ? "Published" : "Saved privately");
    } catch (err) {
      setNotice(err.response?.data?.message || "Unable to save. Please retry.");
    } finally {
      setSaving(false);
    }
  }
  useEffect(() => {
    const shortcut = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!panel) save();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });
  return <>
    <button className="tool" title="Inbox" aria-label="Inbox" onClick={() => open("Inbox")}><Inbox size={17}/></button>
    <button className="tool" title={isPublic ? "Save and update live page" : "Save project"} disabled={saving} onClick={() => save()}>
      <Save size={16}/><span className="wide">{saving ? "Saving…" : isPublic ? "Update live" : "Save"}</span>
    </button>
    <button className="tool primary" disabled={saving} onClick={() => open("Publish")}><Globe size={16}/>{isPublic ? "Share" : "Publish"}</button>
    {!panel && notice && <button role="status" className="studio-notice" onClick={() => setNotice("")}>{dirty && notice === "Published" ? "Unpublished changes" : dirty && notice === "Saved privately" ? "Unsaved changes" : notice} ×</button>}
    <dialog ref={dialog} onClose={() => { setNotice(""); setPanel(""); }} className="studio-dialog">
      <div className="flex items-center justify-between"><strong>{panel === "Inbox" ? "Form inbox" : "Publish page"}</strong>
        <button className="tool" aria-label="Close" onClick={() => dialog.current.close()}><X size={17}/></button>
      </div>
      {panel === "Publish" && <>
        <p className="hint">Anyone with the link can view this design and its source. Saving a public page updates it immediately.</p>
        <label className="flex items-center gap-2"><input type="checkbox" checked={listed} onChange={e => setListed(e.target.checked)}/> List in marketplace</label>
        {isPublic && <div className="flex items-center gap-2">
          <a href={url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 break-all underline">{url}</a>
          <button className="tool" onClick={async () => setNotice(await copyText(url) ? "Link copied" : "Select the link to copy it.")}>Copy link</button>
        </div>}
        <div className="flex flex-wrap gap-2">
          <button className="tool primary" disabled={saving} onClick={() => save(true, listed)}>{isPublic ? "Update page" : "Publish now"}</button>
          {isPublic && <button className="tool" disabled={saving} onClick={() => save(false, false)}>Make private</button>}
        </div>
      </>}
      {panel === "Inbox" && <>
        <p className="hint">Add a Contact form and publish your page to receive messages here. Only you can see the latest 100 submissions.</p>
        {!id || messages?.length === 0 ? "No messages yet." : !messages && !notice ? "Loading…" : messages?.map(m =>
          <article key={m._id} className="border-t border-slate-200 pt-3 break-words">
            <strong>{m.email}</strong><p className="hint">{new Date(m.createdAt).toLocaleString()}</p>
            <p className="whitespace-pre-wrap">{m.message}</p>
          </article>)}
      </>}
      {notice && <p role="status">{notice}</p>}
    </dialog>
  </>;
}
