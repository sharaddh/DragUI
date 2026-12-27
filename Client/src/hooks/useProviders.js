import { useEffect, useState } from "react";
import API from "../api";

export function useProviders() {
  const [providers, setProviders] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    API.get("/auth/providers", { signal: controller.signal, timeout: 90000 })
      .then(({ data }) => setProviders({
        google: data.google === true,
        github: data.github === true,
      }))
      .catch(() => {
        if (!controller.signal.aborted) setProviders({ error: true });
      });
    return () => controller.abort();
  }, []);

  return providers;
}
