import { NextResponse } from "next/server";
import Stripe from "stripe";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/site-url";
import { TOOLKIT, missingToolkitSettings, toolkitSales } from "@/lib/toolkit";

/**
 * One-time Stripe Checkout for the Toolkit. Refuses to take money unless
 * everything needed to deliver the download is configured.
 */
export async function POST(req: Request) {
  const sales = toolkitSales();
  if (!sales) {
    console.warn("[checkout] closed, missing:", missingToolkitSettings().join(", "));
    return NextResponse.json(
      { error: "The Toolkit is not on sale yet. You have not been charged." },
      { status: 503 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`checkout:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a minute. You have not been charged." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  try {
    const base = siteUrl();
    const stripe = new Stripe(sales.stripeKey);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      metadata: { product: TOOLKIT.id },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: TOOLKIT.priceCents,
            product_data: {
              name: TOOLKIT.name,
              description: TOOLKIT.description,
            },
          },
        },
      ],
      success_url: `${base}/toolkit/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/toolkit`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("toolkit checkout failed", err);
    return NextResponse.json(
      { error: "Checkout failed. Please try again in a minute." },
      { status: 500 }
    );
  }
}
