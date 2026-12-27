import { useCallback, useEffect, useMemo, useState } from "react";
import { Users, RefreshCw, Radio, Activity, AlertCircle, Loader2 } from "lucide-react";
import PresenceBar from "../components/PresenceBar";
import ActivityFeed from "../components/ActivityFeed";
import { getActivity, getPresence } from "../api/collaborationApi";

export default function Collaboration() {
  const [sessions, setSessions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const [presenceRes, activityRes] = await Promise.all([
        getPresence().catch(() => null),
        getActivity().catch(() => null),
      ]);

      if (!presenceRes && !activityRes) {
        throw new Error("Unable to reach collaboration endpoints");
      }

      if (!presenceRes) setError("Presence is unavailable. Session information may be outdated.");
      if (!activityRes) setError("Activity is unavailable. Events may be outdated.");
      if (presenceRes) {
        const list = presenceRes.users || presenceRes.sessions || [];
        setSessions(Array.isArray(list) ? list : []);
      }
      if (activityRes) {
        setActivities(Array.isArray(activityRes.activities) ? activityRes.activities : []);
      }
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not load collaboration data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        load(true);
      }
    }, 20000);
    return () => clearInterval(timer);
  }, [load]);

  const users = useMemo(
    () =>
      sessions.map((session, index) => {
        const user = session.user || session;
        return {
          id: user._id || user.id || session._id || index,
          name:
            user.username ||
            user.email?.split("@")[0] ||
            user.adminId ||
            `Guest ${index + 1}`,
          email: user.email || "",
          role: session.role || session.project?.name || "Live session",
        };
      }),
    [sessions]
  );

  const normalizedActivities = useMemo(
    () =>
      activities.map((activity) => ({
        _id: activity._id || `${activity.message}-${activity.createdAt}`,
        message: activity.message || activity.action || "Activity recorded",
        createdAt: activity.createdAt,
      })),
    [activities]
  );

  return (
    <div className="relative min-h-full overflow-hidden bg-[#050505] p-4 font-sans text-white sm:p-6 lg:p-10">
      <div className="pointer-events-none absolute left-[-10%] top-[-15%] h-[420px] w-[420px] rounded-full bg-blue-600/10 mix-blend-screen blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-20%] right-[-10%] h-[440px] w-[440px] rounded-full bg-purple-600/10 mix-blend-screen blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              <Radio className="h-3 w-3" />
              {error ? "Connection issue" : loading ? "Connecting" : "Auto-refresh · 20s"}
            </div>
            <h1 className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              Collaboration
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/40">
              Real-time presence and recent activity across workspaces and the builder.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="hidden text-xs text-white/30 sm:inline">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              type="button"
              onClick={() => load(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Active sessions", value: users.length, icon: Users, color: "text-emerald-300" },
            { label: "Recent events", value: normalizedActivities.length, icon: Activity, color: "text-purple-300" },
            { label: "Sync status", value: error ? "Degraded" : "Live", icon: Radio, color: "text-blue-300" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 backdrop-blur-xl"
            >
              <div>
                <p className="text-xs font-medium text-white/40">{stat.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.04]">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </span>
            <button
              type="button"
              onClick={() => load(true)}
              className="rounded-lg border border-red-400/20 px-3 py-1 text-xs font-medium hover:bg-red-500/10"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-white/[0.06] bg-white/[0.02] py-24">
            <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
            <p className="text-sm text-white/40">Loading collaboration data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <PresenceBar users={users} />
            </div>
            <div className="lg:col-span-3">
              <ActivityFeed activities={normalizedActivities} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
