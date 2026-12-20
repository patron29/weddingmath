import type Stripe from "stripe";

/** The paid product. Everything site-specific about the sale lives here. */
export const TOOLKIT = {
  /** Marks this site's orders, so one Stripe account can serve several sites. */
  id: "wedding-budget-toolkit",
  name: "Wedding Budget Toolkit",
  description:
    "Budget tracker, venue comparison, vendor payment schedule, guest-list cost model, and day-of timeline worksheets.",
  priceCents: 2900,
} as const;

export interface ToolkitSales {
  stripeKey: string;
  webhookSecret: string;
  downloadUrl: string;
  resendKey: string;
  emailFrom: string;
}

const REQUIRED = [
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "TOOLKIT_DOWNLOAD_URL",
  "RESEND_API_KEY",
  "EMAIL_FROM",
] as const;

/** Names (never values) of the settings still needed before selling. */
export function missingToolkitSettings(): string[] {
  return REQUIRED.filter((name) => {
    const value = process.env[name]?.trim();
    if (!value) return true;
    return name === "TOOLKIT_DOWNLOAD_URL" && !/^https:\/\/[^/]/.test(value);
  });
}

/**
 * Settings for selling the Toolkit, or null when it is not for sale. Taking
 * money needs every piece of delivery in place, not just a Stripe key.
 */
export function toolkitSales(): ToolkitSales | null {
  if (missingToolkitSettings().length > 0) return null;
  const read = (name: (typeof REQUIRED)[number]) => process.env[name]!.trim();
  return {
    stripeKey: read("STRIPE_SECRET_KEY"),
    webhookSecret: read("STRIPE_WEBHOOK_SECRET"),
    downloadUrl: read("TOOLKIT_DOWNLOAD_URL"),
    resendKey: read("RESEND_API_KEY"),
    emailFrom: read("EMAIL_FROM"),
  };
}

/** True only for a paid order of this site's Toolkit. */
export function isPaidToolkitOrder(
  session: Pick<Stripe.Checkout.Session, "metadata" | "payment_status">
): boolean {
  return (
    session.metadata?.product === TOOLKIT.id &&
    session.payment_status === "paid"
  );
}

/**
 * Email the download link through Resend. Throws when the email was not
 * accepted, so the webhook fails and Stripe sends the event again. The order
 * id is the idempotency key: a repeated event does not send a second email.
 */
export async function sendToolkitEmail(
  sales: ToolkitSales,
  to: string,
  orderId: string
): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${sales.resendKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `toolkit-${orderId}`,
    },
    body: JSON.stringify({
      from: sales.emailFrom,
      to: [to],
      subject: `Your ${TOOLKIT.name}`,
      text: `Thank you for buying the ${TOOLKIT.name}.\n\nDownload it here:\n${sales.downloadUrl}\n\nKeep this email so you can find the link again.\n`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Email provider answered ${res.status}`);
}
