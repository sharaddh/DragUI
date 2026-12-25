import { useEffect, useState } from "react";
import { Users, Boxes, Folder, Download, RefreshCw } from "lucide-react";
import StatCard from "../components/StatCard";
import AnalyticsChart from "../components/AnalyticsChart";
import RecentComponents from "../components/RecentComponents";
import { getDashboardStats } from "../api/dashboardApi";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !stats) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#050505]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-white/80" />
          <p className="text-sm uppercase tracking-widest text-white/50">Loading Platform...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#050505] px-6 text-center">
        <p className="text-sm text-red-300">{error}</p>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/75 hover:bg-white/[0.08] hover:text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  const summary = stats?.stats || {};
  const recent = stats?.recentComponents || [];

  return (
    <div className="relative min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10 overflow-hidden font-sans selection:bg-purple-500/30">
      
      {/* --- Ambient Background Glows --- */}
      <div className="fixed top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/15 blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none mix-blend-screen" />

      {/* --- Main Content --- */}
      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        
        <header>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 mb-2">
            Dashboard
          </h1>
          <p className="text-white/40 font-light">
            Overview of your platform's performance
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={summary.users ?? 0}
            icon={<Users className="w-6 h-6 text-purple-400" />}
            trend="+12%"
          />
          <StatCard
            title="Components"
            value={summary.components ?? 0}
            icon={<Boxes className="w-6 h-6 text-blue-400" />}
            trend="+5%"
          />
          <StatCard
            title="Active Projects"
            value={summary.projects ?? 0}
            icon={<Folder className="w-6 h-6 text-emerald-400" />}
            trend="+18%"
          />
          <StatCard
            title="Downloads"
            value={summary.downloads ?? 0}
            icon={<Download className="w-6 h-6 text-pink-400" />}
            trend="+24%"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AnalyticsChart
              data={[
                { name: "Jan", value: 30 },
                { name: "Feb", value: 60 },
                { name: "Mar", value: 100 },
                { name: "Apr", value: 85 },
                { name: "May", value: 140 },
              ]}
            />
          </div>
          <div className="lg:col-span-1">
            <RecentComponents items={recent} />
          </div>
        </div>

      </div>
    </div>
  );
}