import PropTypes from "prop-types";
import { Activity, Clock } from "lucide-react";

const timeAgo = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default function ActivityFeed({ activities = [] }) {
  return (
    <section className="h-full rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-purple-300" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/70">
            Activity Feed
          </h2>
        </div>
        <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium text-white/45">
          {activities.length} event{activities.length === 1 ? "" : "s"}
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.08] px-4 py-10 text-center">
          <Activity className="h-8 w-8 text-white/15" />
          <p className="text-sm font-medium text-white/55">No recent activity</p>
          <p className="max-w-xs text-xs text-white/30">
            Workspace updates, publications and audit events will be listed here.
          </p>
        </div>
      ) : (
        <ol className="relative space-y-3 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-white/[0.06]">
          {activities.map((activity) => (
            <li key={activity._id} className="relative flex items-start gap-3">
              <span className="relative z-10 mt-3 flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#0b0b0e]">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
              </span>
              <div className="min-w-0 flex-1 rounded-2xl border border-white/[0.05] bg-white/[0.02] px-4 py-3 transition hover:border-white/[0.1] hover:bg-white/[0.04]">
                <p className="break-words text-sm text-white/75">{activity.message}</p>
                {activity.createdAt && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-white/30">
                    <Clock className="h-3 w-3" />
                    {timeAgo(activity.createdAt)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

ActivityFeed.propTypes = {
  activities: PropTypes.array,
};
