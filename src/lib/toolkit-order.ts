import Stripe from "stripe";
import { isPaidToolkitOrder, toolkitSales } from "@/lib/toolkit";

/**
 * The download address for a checkout session that Stripe says was paid for
 * this Toolkit, or null. The order page uses it so a lost email does not
 * leave a buyer with nothing.
 */
export async function findPaidDownloadUrl(
  sessionId: string | string[] | undefined
): Promise<string | null> {
  const sales = toolkitSales();
  if (!sales || typeof sessionId !== "string" || !/^cs_\w+$/.test(sessionId)) {
    return null;
  }
  try {
    const session = await new Stripe(sales.stripeKey).checkout.sessions.retrieve(
      sessionId
    );
    return isPaidToolkitOrder(session) ? sales.downloadUrl : null;
  } catch (err) {
    console.error("[toolkit] order lookup failed", err);
    return null;
  }
}
