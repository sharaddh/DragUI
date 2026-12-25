import { useEffect, useState } from "react";
import { getComponents } from "../api/component";
import { registry as localRegistry } from "../utils/registry";

const mapRemoteComponent = (comp) => {
  const props = Array.isArray(comp.props) ? comp.props : [];
  const defaultProps = props.reduce((acc, prop) => {
    if (!prop || !prop.name) return acc;
    acc[prop.name] = prop.defaultValue ?? prop.default ?? "";
    return acc;
  }, {});
  const propsSchema = props.reduce((acc, prop) => {
    if (!prop || !prop.name) return acc;
    acc[prop.name] = {
      type: prop.type || "text",
      label: prop.label || prop.name,
      options: prop.options,
    };
    return acc;
  }, {});

  return {
    type: `registry:${comp.slug || comp._id}`,
    name: comp.name,
    label: comp.label || comp.name,
    template: comp.code,
    defaultProps,
    propsSchema,
    remote: true,
  };
};

function mergeRegistry(list) {
  const remote = list
    .filter((comp) => comp?.name && comp.code?.trim() && comp.type !== "backend")
    .map(mapRemoteComponent);

  // Keep local builtins first, then append remote registry entries.
  const existingTypes = new Set(localRegistry.map((c) => c.type));
  const uniqueRemote = remote.filter((comp) => !existingTypes.has(comp.type));
  return uniqueRemote.length ? [...localRegistry, ...uniqueRemote] : localRegistry;
}

export function useRegistry() {
  const [registry, setRegistry] = useState(localRegistry);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      getComponents()
        .then((res) => {
          if (cancelled) return;
          const payload = res?.data;
          const list = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.components)
              ? payload.components
              : [];
          setRegistry(mergeRegistry(list));
        })
        .catch(() => {
          // Keep the last successful registry if a background refresh fails.
        })
        .finally(() => { if (!cancelled) setLoading(false); });
    };

    load();

    // Pick up components published in the admin app while the builder stays open.
    const handleFocus = () => load();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") load();
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return { registry, loading };
}
