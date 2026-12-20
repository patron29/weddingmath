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
        className="btn bg-one! text-ink!"
      >
        {state === "working" ? "Opening checkout…" : label}
      </button>
      {message && (
        <p role="alert" className="mt-4">
          {message}
        </p>
      )}
    </div>
  );
}
