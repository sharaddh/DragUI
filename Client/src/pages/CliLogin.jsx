import { useProviders } from "../hooks/useProviders";
import { useState } from "react";
import { API_URL } from "../api";

export default function CliLogin() {
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const redirect = params.get("redirect");
  const redirectQuery = redirect
    ? `?redirect=${encodeURIComponent(redirect)}`
    : "";

  const providers = useProviders();

  const googleLogin = () => {
    window.location.href = `${API_URL}/auth/google${redirectQuery}`;
  };

  const githubLogin = () => {
    window.location.href = `${API_URL}/auth/github${redirectQuery}`;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-900/95 p-8 shadow-2xl sm:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-sm font-black text-white shadow-lg shadow-cyan-500/25">
            DU
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
            DropUI CLI authentication
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Finish your terminal login
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">
            After you sign in,
            the browser will hand the token back to your terminal automatically.
          </p>
        </div>

        {!providers && <p role="status">Checking sign-in options…</p>}
        {providers && !providers.google && !providers.github && (
          <p role="status" className="text-center text-amber-300">
            {providers.error ? "Could not load sign-in options." : "Browser sign-in is disabled."}
            {" "}Run <code>dropui login</code> and choose email and password.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {providers?.google && (<button
            type="button"
            onClick={googleLogin}
            className="inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </button>)}

          {providers?.github && (<button
            type="button"
            onClick={githubLogin}
            className="inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-800 px-5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z" />
            </svg>
            Continue with GitHub
          </button>)}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/70 p-5 text-sm text-slate-400">
          <p className="font-semibold text-slate-100">CLI login flow</p>
          <p className="mt-2 leading-6">
            This screen signs you in for the terminal. Complete authentication
            here and return to the terminal — your CLI receives the session token
            automatically.
          </p>
          {redirect ? (
            <p className="mt-3 break-all text-slate-300">
              Redirect destination:{" "}
              <span className="font-mono text-xs text-cyan-300">{redirect}</span>
            </p>
          ) : (
            <p className="mt-3 text-amber-300">
              No redirect target was detected. Launch login from the CLI
              (<code className="font-mono">dropui login</code>) for the full flow.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
