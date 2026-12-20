"use client";

import { useId, useState } from "react";

export function SubscribeForm({ source = "site" }: { source?: string }) {
  // Next keeps recently visited pages in the DOM, so a fixed id would repeat.
  const id = useId();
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
      if (!res.ok || data?.ok !== true) {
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
    <form onSubmit={submit} className="flex max-w-md flex-wrap gap-2">
      <label htmlFor={id} className="w-full font-medium">
        Email address
      </label>
      <input
        id={id}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-13 min-w-0 flex-1 basis-52 rounded-lg border border-muted bg-white px-3 text-lg text-ink"
      />
      <button
        type="submit"
        disabled={state === "sending"}
        className="btn shrink-0"
      >
        {state === "sending" ? "Joining…" : "Get free tips"}
      </button>
      {message && (
        <p
          role={state === "error" ? "alert" : "status"}
          className="w-full font-medium"
        >
          {message}
        </p>
      )}
    </form>
  );
}
