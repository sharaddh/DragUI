import PropTypes from "prop-types";
import { Users, Circle } from "lucide-react";

export default function PresenceBar({ users = [] }) {
  return (
    <section className="h-full rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-emerald-300" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/70">
            Active Presence
          </h2>
        </div>
        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
          {users.length} online
        </span>
      </div>

      {users.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.08] px-4 py-10 text-center">
          <Users className="h-8 w-8 text-white/15" />
          <p className="text-sm font-medium text-white/55">No active sessions</p>
          <p className="max-w-xs text-xs text-white/30">
            Sessions will appear here as builders connect to a project.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {users.map((user) => {
            const initials = String(user.name || "?")
              .slice(0, 2)
              .toUpperCase();
            return (
              <li
                key={user.id}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-3 transition hover:border-white/[0.1] hover:bg-white/[0.04]"
              >
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-tr from-emerald-500/25 to-blue-500/20 text-xs font-bold text-white/85">
                  {initials}
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#0b0b0e] bg-[#0b0b0e]">
                    <Circle className="h-2.5 w-2.5 fill-emerald-400 text-emerald-400" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white/85">{user.name}</p>
                  <p className="truncate text-xs text-white/35">{user.role || "Live session"}</p>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

PresenceBar.propTypes = {
  users: PropTypes.array,
};
