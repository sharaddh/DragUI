import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProject } from "../api/projects";
import Renderer from "../components/Renderer";
import { PageContext } from "../utils/studio";
import { useRegistry } from "../hooks/useRegistry";

export default function Published() {
  const { id } = useParams();
  const { registry, loading } = useRegistry();
  const [result, setResult] = useState();
  const project = result?.id === id ? result.project : undefined;
  useEffect(() => {
    let alive = true;
    getProject(id).then(({ data }) => {
      if (alive) setResult({ id, project: data.project?.isPublic && data.project.design ? data.project : null });
    }).catch(() => { if (alive) setResult({ id, project: null }); });
    return () => { alive = false; };
  }, [id]);
  if (!project) return <main className="grid min-h-screen place-items-center">{project === undefined ? "Loading…" : "This page is unavailable."}</main>;
  return <PageContext.Provider value={{ registry, loading, editing: false, projectId: project.projectId }}>
    <title>{project.name}</title>
    <main className="artboard"><Renderer node={project.design}/></main>
  </PageContext.Provider>;
}
