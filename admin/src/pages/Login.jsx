import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Login() {
  const navigate = useNavigate();
  const { login, user, loading: authLoading } = useAuth();

  const emptyForm = { adminId: "", password: "", email: "", setupKey: "" };
  const [form, setForm] = useState(emptyForm);
  const [setup, setSetup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && user) {
      navigate("/", { replace: true });
    }
  }, [authLoading, user, navigate]);

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.adminId.trim() || !form.password) {
      setError("Please fill in your admin ID and password.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await login(form.adminId.trim(), form.password, setup ? {
        email: form.email.trim(),
        setupKey: form.setupKey.trim(),
        firstOnly: true,
      } : undefined);
      toast.success("Authentication successful");
      navigate("/", { replace: true });
    } catch (err) {
      const message =
        err?.response?.data?.message || "Cannot reach the API. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] font-sans selection:bg-purple-500/30">
      <div className="pointer-events-none absolute left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-purple-600/20 mix-blend-screen blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-10%] right-[-10%] h-[600px] w-[600px] rounded-full bg-blue-600/20 mix-blend-screen blur-[150px]" />

      <form
        onSubmit={submit}
        className="relative z-10 mx-4 w-full max-w-md rounded-[2rem] border border-white/[0.08] bg-white/[0.03] p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] backdrop-blur-3xl sm:p-10"
      >
        <div className="mb-9 text-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"
              />
            </svg>
          </div>
          <h1 className="mb-2 bg-gradient-to-b from-white to-white/60 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            DropUI Admin
          </h1>
          <p className="text-sm font-light text-white/40">
            {setup ? "Use the ADMIN_SETUP_KEY from the Render API environment to create the first administrator." : "Secure access to your platform dashboard"}
          </p>
        </div>

        <div className="space-y-5">
          {setup && ["email", "setupKey"].map(name => (
            <input key={name} name={name} type={name === "email" ? "email" : "password"}
              required disabled={isLoading} autoComplete={name === "email" ? "email" : "off"}
              placeholder={name === "email" ? "Admin email" : "Admin setup key"}
              aria-label={name === "email" ? "Admin email" : "Admin setup key"}
              value={form[name]} onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white focus:border-purple-400"
            />
          ))}
          <div className="group relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <svg
                className="h-5 w-5 text-white/40 transition-colors group-focus-within:text-white/80"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <input
              id="adminId"
              name="adminId"
              type="text"
              autoComplete="username"
              required
              placeholder="Admin ID"
              className="w-full rounded-2xl border border-white/[0.05] bg-white/[0.04] py-3.5 pl-12 pr-4 text-white placeholder-white/30 backdrop-blur-sm transition-all duration-300 focus:border-white/20 focus:bg-white/[0.08] focus:outline-none focus:ring-4 focus:ring-white/[0.05]"
              value={form.adminId}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <div className="group relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <svg
                className="h-5 w-5 text-white/40 transition-colors group-focus-within:text-white/80"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              minLength={setup ? 8 : undefined}
              autoComplete={setup ? "new-password" : "current-password"}
              required
              placeholder="Password"
              className="w-full rounded-2xl border border-white/[0.05] bg-white/[0.04] py-3.5 pl-12 pr-4 text-white placeholder-white/30 backdrop-blur-sm transition-all duration-300 focus:border-white/20 focus:bg-white/[0.08] focus:outline-none focus:ring-4 focus:ring-white/[0.05]"
              value={form.password}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="group relative mt-8 w-full overflow-hidden rounded-2xl bg-white py-3.5 font-semibold text-black shadow-[0_0_20px_rgba(255,255,255,0.15)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100"
        >
          <span className="relative flex items-center justify-center gap-2">
            {isLoading ? (
              <>
                <svg
                  className="h-5 w-5 animate-spin text-black"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Authenticating...
              </>
            ) : (
              setup ? "Create administrator" : "Sign In"
            )}
          </span>
        </button>

        <button type="button" disabled={isLoading}
          className="mt-6 w-full text-center text-sm text-purple-200 hover:underline"
          onClick={() => {
            setSetup(!setup);
            setForm(emptyForm);
            setError("");
          }}>
          {setup ? "Back to sign in" : "Set up the first administrator"}
        </button>
      </form>
    </div>
  );
}
