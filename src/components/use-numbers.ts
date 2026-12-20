"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { readNumbers, writeNumbers, type Numbers } from "@/lib/share";

function onHashChange(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

/**
 * The numbers of one calculator: what was typed, else what the address says,
 * else the starting value. Typed numbers are copied to the address, so a
 * reload, the back button and a shared link all keep them.
 */
export function useNumbers<T extends Numbers>(startingValues: T) {
  const [start] = useState(startingValues);
  const [typed, setTyped] = useState<Partial<T>>({});
  const hash = useSyncExternalStore(onHashChange, () => window.location.hash, () => "");
  const values: T = { ...start, ...readNumbers(hash, start), ...typed };
  const fragment = writeNumbers(values);
  const hasTyped = Object.keys(typed).length > 0;

  useEffect(() => {
    if (!hasTyped) return;
    // Safari refuses address changes that follow each other too quickly.
    const timer = setTimeout(() => window.history.replaceState(null, "", `#${fragment}`), 300);
    return () => clearTimeout(timer);
  }, [hasTyped, fragment]);

  // Opening another shared link on the same page replaces what was typed.
  useEffect(() => onHashChange(() => setTyped({})), []);

  return {
    values,
    set: (key: keyof T) => (n: number) => setTyped((now) => ({ ...now, [key]: n })),
    share: {
      fragment,
      changed: fragment !== writeNumbers(start),
      reset: () => {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        setTyped({});
      },
    },
  };
}

export type Share = ReturnType<typeof useNumbers>["share"];
