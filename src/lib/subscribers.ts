import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { onVercel } from "@/lib/site-url";

export interface Subscriber {
  email: string;
  source: string;
  at: string;
}

type Save = (subscriber: Subscriber) => Promise<void>;

/**
 * Where email sign-ups are kept, chosen by SUBSCRIBER_STORE:
 * - "redis": a hosted Redis with a REST API (Upstash, also sold as a Vercel
 *   integration), found through KV_REST_API_URL and KV_REST_API_TOKEN.
 * - "file": .data/subscribers.jsonl on a machine with a writable disk. Never
 *   used on Vercel, where the disk is read-only.
 * Unset means "file" in development and no sign-ups in production.
 * Returns null when there is nowhere to keep a sign-up.
 */
export function subscriberStore(): Save | null {
  const choice =
    process.env.SUBSCRIBER_STORE?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : "file");

  if (choice === "redis") {
    const url = process.env.KV_REST_API_URL?.trim();
    const token = process.env.KV_REST_API_TOKEN?.trim();
    return url && token ? (s) => saveToRedis(url, token, s) : null;
  }
  if (choice === "file" && !onVercel()) return saveToFile;
  return null;
}

/** Whether pages may show the sign-up form. */
export function signupsOpen(): boolean {
  return subscriberStore() !== null;
}

async function saveToRedis(url: string, token: string, s: Subscriber) {
  // One hash keyed by email: a repeat sign-up keeps the first record.
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["HSETNX", "weddingmath:subscribers", s.email, JSON.stringify(s)]),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => null)) as { result?: unknown } | null;
  // 1 = saved now, 0 = already on the list. Anything else was not stored.
  if (!res.ok || (data?.result !== 0 && data?.result !== 1)) {
    throw new Error(`Subscriber store answered ${res.status}`);
  }
}

async function saveToFile(s: Subscriber) {
  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(
    path.join(dir, "subscribers.jsonl"),
    JSON.stringify(s) + "\n",
    "utf8"
  );
}
