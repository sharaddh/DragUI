import { useProviders } from "../hooks/useProviders";
import { useState, useContext, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Terminal,
  CheckCircle2,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { loginAPI, registerAPI, googleLogin, githubLogin } from "../api/auth";
import { AuthContext } from "../context/authContext";

const FEATURES = [
  {
    icon: Layers,
    title: "Visual drag & drop builder",
    text: "Compose pages from ready-made components and fine-tune every property.",
  },
  {
    icon: Sparkles,
    title: "Theme everything",
    text: "Customize colors, typography and radius with live preview.",
  },
  {
    icon: Terminal,
    title: "Pull with the CLI",
    text: "Export a saved project as clean React code in one command.",
  },
];

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function Login() {
  const { login, token, loading: authLoading } = useContext(AuthContext) || {};
  const providers = useProviders();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectTarget = (() => {
    const from = location.state?.from;
    if (from?.pathname) return `${from.pathname}${from.search || ""}`;
    return sessionStorage.getItem("dropui.returnTo") || "/dashboard";
  })();

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const oauthError = query.get("error");
    if (oauthError) {
      setError(
        oauthError === "oauth_failed"
          ? "We couldn't complete that sign-in. Please try again."
          : `Sign-in failed: ${oauthError}`
      );
    }
  }, [location.search]);

  useEffect(() => {
    if (token && !authLoading) navigate(redirectTarget, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, authLoading]);

  const isRegister = mode === "register";

  const updateField = (key, value) => {
    setError("");
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    const email = form.email.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!form.password) {
      setError("Please enter your password.");
      return;
    }
    if (isRegister && form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        email,
        password: form.password,
        ...(isRegister
          ? { username: form.username.trim().slice(0, 50) }
          : {}),
      };
      const res = isRegister
        ? await registerAPI(payload)
        : await loginAPI(payload);

      const { token: nextToken, user: nextUser } = res.data || {};
      if (!nextToken) throw new Error("Unexpected response from server");

      sessionStorage.removeItem("dropui.returnTo");
      login(nextToken, nextUser);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          (isRegister ? "Could not create your account" : "Sign in failed")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="workspace min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-slate-950 px-12 py-14 text-white lg:flex lg:flex-col">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-sm font-black text-white shadow-lg shadow-cyan-500/30">
            DU
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">DropUI</p>
            <p className="text-xs text-slate-400">Visual builder for real products</p>
          </div>
        </Link>

        <div className="relative my-auto max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
            Build · Style · Export
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
            Design interfaces visually, ship clean React code.
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-400">
            Drag components onto the canvas, tune styles with a live inspector,
            save projects to the cloud and pull them locally with the CLI.
          </p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cyan-300">
                  <feature.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{feature.title}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-slate-500">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          Secure JWT authentication · OAuth ready
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-sm font-black text-white shadow-lg shadow-cyan-500/20">
              DU
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">DropUI</p>
              <p className="text-xs text-slate-500">Visual builder for real products</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-8">
            <div className="mb-6 flex rounded-2xl bg-slate-100 p-1">
              {[
                { id: "login", label: "Sign in" },
                { id: "register", label: "Create account" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMode(tab.id)}
                  className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    mode === tab.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {isRegister ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {isRegister
                ? "Start building and saving visual projects in seconds."
                : "Sign in to continue to your workspace."}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {isRegister && (
                <div>
                  <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Display name <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={form.username}
                    onChange={(e) => updateField("username", e.target.value)}
                    placeholder="Sharad"
                    maxLength={50}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                  />
                </div>
              )}

              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder={isRegister ? "At least 6 characters" : "Enter your password"}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isRegister ? "Creating account..." : "Signing in..."}
                  </>
                ) : (
                  <>
                    {isRegister ? "Create account" : "Sign in"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {!providers && <p role="status" className="mt-5 text-center text-sm text-slate-500">Checking other sign-in options…</p>}
            {providers?.error && <p role="status" className="mt-5 text-center text-sm text-slate-500">
              Could not load other sign-in options. <button type="button" className="underline" onClick={() => window.location.reload()}>Retry</button>
            </p>}
            {(providers?.google || providers?.github) && <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>}

            <div className="grid grid-flow-col auto-cols-fr gap-3">
              {providers?.google && (<button
                type="button"
                onClick={googleLogin}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <GoogleIcon />
                Google
              </button>)}
              {providers?.github && (<button
                type="button"
                onClick={githubLogin}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <FaGithub className="h-5 w-5" />
                GitHub
              </button>)}
            </div>

            <p className="mt-6 text-center text-xs text-slate-400">
              By continuing you agree to the DropUI <Link to="/terms" className="underline hover:text-slate-600">terms</Link> and <Link to="/privacy" className="underline hover:text-slate-600">privacy policy</Link>.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "New to DropUI?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? "login" : "register")}
              className="font-semibold text-cyan-600 hover:text-cyan-700"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
