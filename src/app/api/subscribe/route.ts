import { NextRequest, NextResponse } from "next/server";
import { isValidEmail, rateLimit } from "@/lib/rate-limit";
import { subscriberStore } from "@/lib/subscribers";

/**
 * Email capture for the launch list. Answers ok only after the configured
 * store (see lib/subscribers) confirmed it kept the address.
 */
export async function POST(req: NextRequest) {
  const save = subscriberStore();
  if (!save) {
    return NextResponse.json(
      { error: "Sign-ups are not open yet. Your address was not saved." },
      { status: 503 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`subscribe:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a minute." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  let body: { email?: unknown; source?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }
  const source =
    typeof body?.source === "string" && body.source.length <= 40
      ? body.source
      : "site";

  try {
    await save({
      email: email.toLowerCase(),
      source,
      at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("subscribe store failed", err);
    return NextResponse.json(
      { error: "Could not save your signup. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
