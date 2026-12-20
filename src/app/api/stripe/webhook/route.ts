import { NextResponse } from "next/server";
import Stripe from "stripe";
import { isPaidToolkitOrder, sendToolkitEmail, toolkitSales } from "@/lib/toolkit";

/**
 * Stripe calls this after a purchase; it emails the download link. Any
 * answer other than 2xx makes Stripe send the event again later, so a failed
 * email is retried rather than lost.
 */
export async function POST(req: Request) {
  const sales = toolkitSales();
  if (!sales) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    event = new Stripe(sales.stripeKey).webhooks.constructEvent(
      await req.text(),
      req.headers.get("stripe-signature") ?? "",
      sales.webhookSecret
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  // Slower payment methods complete checkout unpaid and succeed later.
  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object;
  if (!isPaidToolkitOrder(session)) {
    return NextResponse.json({ received: true });
  }

  try {
    const email = session.customer_details?.email;
    if (!email) throw new Error("Order has no email address");
    await sendToolkitEmail(sales, email, session.id);
  } catch (err) {
    console.error(`[toolkit] delivery failed for order ${session.id}`, err);
    return NextResponse.json({ error: "Delivery failed." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
