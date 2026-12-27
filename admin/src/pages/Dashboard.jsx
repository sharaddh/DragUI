import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Boxes, Folder, Download, RefreshCw, Plus, ChevronRight } from "lucide-react";
import AnalyticsChart from "../components/AnalyticsChart";
import { getDashboardStats } from "../api/dashboardApi";

const metrics = [
  ["users", "Users", Users], ["components", "Components", Boxes],
  ["projects", "Projects", Folder], ["downloads", "Downloads", Download],
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setData(await getDashboardStats());
    } catch (err) {
      setError(err.response?.data?.message || "Could not refresh dashboard. Check your connection and retry.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);
  return (
    <section className="workspace">
      <header className="page-heading">
        <div><h1>Dashboard</h1><p>Platform totals and registry activity</p></div>
        <div className="flex gap-2">
          <button className="action" onClick={load} disabled={loading} aria-label="Refresh dashboard">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""}/>
          </button>
          <Link className="action primary" to="/components/new"><Plus size={17}/>New component</Link>
        </div>
      </header>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(([key, label, Icon]) => (
          <div key={key} className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between text-sm text-zinc-300">{label}<Icon size={17} className="text-violet-300"/></div>
            <div className="mt-3 text-2xl font-semibold tabular-nums sm:text-3xl">{data?.stats?.[key]?.toLocaleString() ?? "—"}</div>
          </div>
        ))}
      </div>
      {data && <>
        <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0">
            {data.signups?.length ? <AnalyticsChart data={data.signups}/> :
              <div className="panel p-6">Registration history unavailable</div>}
          </div>
          <div className="panel min-w-0 p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-semibold">Recently updated</h2>
              <Link className="text-sm text-violet-300" to="/components">View all</Link>
            </div>
            {data.recentComponents?.length ? data.recentComponents.map(item => (
              <Link key={item._id} to={`/components/edit/${item._id}`} className="flex items-center gap-3 border-t border-white/10 py-3 hover:text-violet-200">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{item.name}</div>
                  <div className="text-xs text-zinc-400">{new Date(item.updatedAt).toLocaleDateString()}</div>
                </div>
                <span className="badge" data-status={item.status}>{item.status}</span><ChevronRight size={15}/>
              </Link>
            )) : <Link className="text-sm text-violet-300" to="/components/new">Create your first component →</Link>}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {["draft","published","archived"].map(status => (
            <Link className="action capitalize" key={status} to={`/components?status=${status}`}>
              {status} <strong>{data.statusCounts?.[status] ?? 0}</strong><ChevronRight size={15}/>
            </Link>
          ))}
        </div>
      </>}
    </section>
  );
}
