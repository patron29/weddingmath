"use client";

import { useState } from "react";

export function CheckoutButton({ label = "Get the Wedding Budget Toolkit — $29" }: { label?: string }) {
  const [state, setState] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState("");

  async function buy() {
    setState("working");
    setMessage("");
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        throw new Error(
          data?.error ?? "Checkout is not available right now. You have not been charged."
        );
      }
      window.location.href = data.url;
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={buy}
        disabled={state === "working"}
        className="bg-rose-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
      >
        {state === "working" ? "Opening checkout…" : label}
      </button>
      {message && (
        <p role="alert" className="mt-2 inline-block bg-white px-2 py-1 text-sm text-red-700">
          {message}
        </p>
      )}
    </div>
  );
}
