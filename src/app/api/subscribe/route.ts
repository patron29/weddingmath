import { NextRequest, NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { isValidEmail, rateLimit } from "@/lib/rate-limit";

/**
 * Email capture for the launch list. Subscribers are appended to a
 * server-side JSONL file (.data/subscribers.jsonl, gitignored) so signups
 * survive restarts and are never stored in the browser. When deployed to
 * a read-only filesystem this returns a clear error instead of claiming
 * success.
 */
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`subscribe:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a minute." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  let body: { email?: unknown; source?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }
  const source =
    typeof body.source === "string" && body.source.length <= 40
      ? body.source
      : "site";

  try {
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(
      path.join(dir, "subscribers.jsonl"),
      JSON.stringify({ email: email.toLowerCase(), source, at: new Date().toISOString() }) + "\n",
      "utf8"
    );
  } catch (err) {
    console.error("subscribe store failed", err);
    return NextResponse.json(
      { error: "Could not save your signup. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
