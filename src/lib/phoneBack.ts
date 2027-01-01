import { useEffect, useRef } from "react";

/** Screens that are open inside an app, innermost last. The browser's back button closes one. */
const stack: (() => void)[] = [];

/** Register a close action while `handler` is set; pass null when there is nothing to close. */
export function usePhoneBack(handler: (() => void) | null) {
  const latest = useRef(handler);
  latest.current = handler;
  const active = handler !== null;
  useEffect(() => {
    if (!active) return;
    const run = () => latest.current?.();
    stack.push(run);
    return () => {
      const index = stack.lastIndexOf(run);
      if (index >= 0) stack.splice(index, 1);
    };
  }, [active]);
}
/** Close the innermost open screen. False when only the app itself is left to close. */
export function runPhoneBack(): boolean {
  const close = stack.at(-1);
  close?.();
  return close !== undefined;
}
