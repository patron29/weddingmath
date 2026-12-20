"use client";

import { useState } from "react";
import type { Share } from "@/components/use-numbers";

const BUTTON = "link min-h-11 cursor-pointer";

/** Copy a link that opens this calculator with the same numbers, or start over. */
export function ShareNumbers({ fragment, changed, reset }: Share) {
  // Remembers which numbers were copied, so the message goes away when they change.
  const [result, setResult] = useState<{ fragment: string; ok: boolean } | null>(null);
  const current = result?.fragment === fragment ? result : null;

  async function copy() {
    const url = new URL(window.location.href);
    url.hash = fragment;
    window.history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url.href);
      setResult({ fragment, ok: true });
    } catch {
      setResult({ fragment, ok: false });
    }
  }

  return (
    <div className="mt-4 border-t border-white/20 pt-2">
      <div className="flex flex-wrap gap-x-6">
        <button type="button" onClick={copy} className={BUTTON}>
          Copy link with these numbers
        </button>
        {changed && (
          <button type="button" onClick={reset} className={BUTTON}>
            Start over
          </button>
        )}
      </div>
      <p role="status">
        {current && (current.ok ? "Link copied." : "Could not copy. The link is in your browser's address bar.")}
      </p>
    </div>
  );
}
