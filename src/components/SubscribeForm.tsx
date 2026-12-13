"use client";

import { useState } from "react";

export function SubscribeForm({ source = "site" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "Could not subscribe. Try again.");
      }
      setState("done");
      setMessage("You're on the list. Watch your inbox for the launch note.");
      setEmail("");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <form onSubmit={submit} className="flex max-w-md gap-2">
      <label htmlFor="subscribe-email" className="sr-only">
        Email address
      </label>
      <input
        id="subscribe-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="w-full border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-900"
      />
      <button
        type="submit"
        disabled={state === "sending"}
        className="shrink-0 bg-rose-600 px-4 py-2.5 font-medium text-white hover:bg-rose-500 disabled:opacity-50"
      >
        {state === "sending" ? "Joining…" : "Get free tips"}
      </button>
      {message && (
        <p
          role={state === "error" ? "alert" : "status"}
          className={`w-full pt-1 text-sm ${state === "error" ? "text-red-700" : "text-emerald-700"}`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
