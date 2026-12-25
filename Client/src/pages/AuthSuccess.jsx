import { useEffect, useRef, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthContext } from "../context/authContext";

export default function AuthSuccess() {
  const { login } = useContext(AuthContext) || {};
  const navigate = useNavigate();
  const location = useLocation();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const token = new URLSearchParams(location.search).get("token");
    if (token) {
      login?.(token);
      navigate("/dashboard", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="ui-shell flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-8 py-10 shadow-sm">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-500" />
        <p className="text-sm font-medium text-slate-600">Signing you in...</p>
      </div>
    </div>
  );
}
