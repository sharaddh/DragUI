import { useSyncExternalStore } from "react";

const read = () => localStorage.getItem("dropui-dark") === "true";
const subscribe = (notify) => {
  window.addEventListener("storage", notify);
  window.addEventListener("appearance", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("appearance", notify);
  };
};

export function useAppearance() {
  const dark = useSyncExternalStore(subscribe, read);
  return [dark, () => {
    localStorage.setItem("dropui-dark", String(!dark));
    window.dispatchEvent(new Event("appearance"));
  }];
}
