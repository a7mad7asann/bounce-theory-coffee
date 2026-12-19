import { useSyncExternalStore } from "react";

const preference = globalThis.window?.matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(notify: () => void) {
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => preference.matches, () => false);
}
