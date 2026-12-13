import { NextResponse } from "next/server";
import Stripe from "stripe";

const TOOLKIT_PRICE_CENTS = 2900;

/**
 * One-time Stripe Checkout for the Wedding Budget Toolkit.
 * Without STRIPE_SECRET_KEY the route returns a clear 503 so the UI can
 * offer the email list instead of pretending checkout works.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return NextResponse.json(
      { error: "Checkout opens at launch. Join the email list to get it first." },
      { status: 503 }
    );
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

  try {
    const stripe = new Stripe(secret);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: TOOLKIT_PRICE_CENTS,
            product_data: {
              name: "Wedding Budget Toolkit",
              description:
                "Budget tracker, venue comparison, vendor payment schedule, guest-list cost model, and day-of timeline worksheets.",
            },
          },
        },
      ],
      success_url: `${siteUrl}/toolkit/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/toolkit`,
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
