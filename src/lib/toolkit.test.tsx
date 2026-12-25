import { renderToStaticMarkup } from "react-dom/server";
import { POST as checkout } from "@/app/api/checkout/route";
import { POST as webhook } from "@/app/api/stripe/webhook/route";
import ToolkitPage, { generateMetadata } from "@/app/toolkit/page";
import { TOOLKIT, missingToolkitSettings } from "./toolkit";
import { findPaidDownloadUrl } from "./toolkit-order";

// The fake Stripe never reaches the network. Signature checks use the real
// library code, which works offline.
const createSession = jest.fn();
const retrieveSession = jest.fn();
jest.mock("stripe", () => {
  const Real = jest.requireActual("stripe");
  return {
    __esModule: true,
    default: class {
      webhooks = new Real("sk_test_fake").webhooks;
      checkout = {
        sessions: {
          create: (...args: unknown[]) => createSession(...args),
          retrieve: (...args: unknown[]) => retrieveSession(...args),
        },
      };
    },
  };
});

const original = process.env;
const realFetch = global.fetch;
const fakeFetch = jest.fn();

const READY: Record<string, string> = {
  NODE_ENV: "production",
  NEXT_PUBLIC_SITE_URL: "https://site.example",
  STRIPE_SECRET_KEY: "sk_test_fake",
  STRIPE_WEBHOOK_SECRET: "whsec_fake",
  TOOLKIT_DOWNLOAD_URL: "https://files.example/toolkit.zip",
  RESEND_API_KEY: "re_fake",
  EMAIL_FROM: "Shop <shop@site.example>",
};
const NEEDED = Object.keys(READY).slice(2);

function setEnv(values: Record<string, string>) {
  process.env = { ...values } as unknown as NodeJS.ProcessEnv;
}

function without(name: string) {
  return Object.fromEntries(Object.entries(READY).filter(([key]) => key !== name));
}

beforeEach(() => {
  createSession.mockReset().mockResolvedValue({ url: "https://stripe.example/pay" });
  retrieveSession.mockReset();
  fakeFetch.mockReset().mockImplementation(async () => Response.json({ id: "email_1" }));
  global.fetch = fakeFetch;
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(console, "warn").mockImplementation(() => {});
  setEnv(READY);
});

afterEach(() => {
  process.env = original;
  global.fetch = realFetch;
  jest.restoreAllMocks();
});

let visitor = 0;

function buy(ip = `10.0.0.${++visitor}`) {
  return checkout(
    new Request("https://site.example/api/checkout", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
    })
  );
}

describe("checkout", () => {
  it.each(NEEDED)("takes no money when %s is missing", async (name) => {
    setEnv(without(name));
    expect(missingToolkitSettings()).toEqual([name]);
    const res = await buy();
    expect(res.status).toBe(503);
    expect((await res.json()).url).toBeUndefined();
    expect(createSession).not.toHaveBeenCalled();
  });

  it("takes no money when the download address is not a secure link", async () => {
    setEnv({ ...READY, TOOLKIT_DOWNLOAD_URL: "todo" });
    expect((await buy()).status).toBe(503);
    expect(createSession).not.toHaveBeenCalled();
  });

  it("opens checkout once delivery is configured", async () => {
    const res = await buy();
    expect(await res.json()).toEqual({ url: "https://stripe.example/pay" });
    expect(createSession).toHaveBeenCalledWith(
      expect.objectContaining({
        metadata: { product: TOOLKIT.id },
        success_url:
          "https://site.example/toolkit/success?session_id={CHECKOUT_SESSION_ID}",
      })
    );
  });

  it("limits one visitor to 10 attempts a minute, and nobody else", async () => {
    const now = jest.spyOn(Date, "now").mockReturnValue(1_000_000);
    for (let i = 0; i < 10; i++) expect((await buy("10.1.0.1")).status).toBe(200);
    const refused = await buy("10.1.0.1");
    expect(refused.status).toBe(429);
    expect(refused.headers.get("Retry-After")).toBe("60");
    expect((await refused.json()).url).toBeUndefined();
    expect(createSession).toHaveBeenCalledTimes(10);
    expect((await buy("10.1.0.2")).status).toBe(200);
    now.mockReturnValue(1_060_000);
    expect((await buy("10.1.0.1")).status).toBe(200);
  });

  it("answers with a readable error when Stripe fails", async () => {
    createSession.mockRejectedValue(new Error("stripe is down"));
    const res = await buy();
    expect(res.status).toBe(500);
    expect((await res.json()).error).toMatch(/try again/i);
  });
});

describe("toolkit page", () => {
  it("offers no purchase and promises no delivery until it is for sale", () => {
    setEnv(without("TOOLKIT_DOWNLOAD_URL"));
    const html = renderToStaticMarkup(<ToolkitPage />);
    expect(html).toContain("Not on sale yet.");
    expect(html).not.toMatch(/\$29|<button|download link/i);
    expect(generateMetadata().description).not.toContain("$29");
  });

  it("shows the price and the buy button when it is", () => {
    const html = renderToStaticMarkup(<ToolkitPage />);
    expect(html).toContain("$29, once.");
    expect(html).toContain("<button");
  });
});

const PAID = {
  id: "cs_test_1",
  object: "checkout.session",
  payment_status: "paid",
  metadata: { product: TOOLKIT.id },
  customer_details: { email: "buyer@example.com" },
};

function stripeEvent(
  session: object,
  { type = "checkout.session.completed", secret = READY.STRIPE_WEBHOOK_SECRET } = {}
) {
  const payload = JSON.stringify({ id: "evt_1", object: "event", type, data: { object: session } });
  const Real = jest.requireActual("stripe");
  const signature = new Real("sk_test_fake").webhooks.generateTestHeaderString({ payload, secret });
  return new Request("https://site.example/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  });
}

describe("stripe webhook", () => {
  it("emails the download link for a paid order", async () => {
    expect((await webhook(stripeEvent(PAID))).status).toBe(200);
    expect(fakeFetch).toHaveBeenCalledTimes(1);
    const [url, init] = fakeFetch.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers["Idempotency-Key"]).toBe("toolkit-cs_test_1");
    const email = JSON.parse(init.body);
    expect(email.to).toEqual(["buyer@example.com"]);
    expect(email.text).toContain(READY.TOOLKIT_DOWNLOAD_URL);
  });

  it("rejects a wrong or missing signature", async () => {
    expect((await webhook(stripeEvent(PAID, { secret: "whsec_other" }))).status).toBe(400);
    const unsigned = new Request("https://site.example/api/stripe/webhook", {
      method: "POST",
      body: JSON.stringify({ type: "checkout.session.completed", data: { object: PAID } }),
    });
    expect((await webhook(unsigned)).status).toBe(400);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("waits for slower payments to clear before delivering", async () => {
    await webhook(stripeEvent({ ...PAID, payment_status: "unpaid" }));
    expect(fakeFetch).not.toHaveBeenCalled();
    await webhook(stripeEvent(PAID, { type: "checkout.session.async_payment_succeeded" }));
    expect(fakeFetch).toHaveBeenCalledTimes(1);
  });

  it("ignores other products and other events", async () => {
    expect((await webhook(stripeEvent({ ...PAID, metadata: { product: "other" } }))).status).toBe(200);
    expect((await webhook(stripeEvent(PAID, { type: "charge.refunded" }))).status).toBe(200);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("asks Stripe to retry when the email was not sent", async () => {
    fakeFetch.mockImplementation(async () => Response.json({}, { status: 500 }));
    expect((await webhook(stripeEvent(PAID))).status).toBe(500);
    expect((await webhook(stripeEvent({ ...PAID, customer_details: null }))).status).toBe(500);
  });

  it("asks Stripe to retry when delivery is not configured", async () => {
    const event = stripeEvent(PAID);
    setEnv(without("RESEND_API_KEY"));
    expect((await webhook(event)).status).toBe(503);
  });
});

describe("order page lookup", () => {
  it("gives the link only for a paid order of this product", async () => {
    retrieveSession.mockResolvedValue(PAID);
    expect(await findPaidDownloadUrl("cs_test_1")).toBe(READY.TOOLKIT_DOWNLOAD_URL);
    retrieveSession.mockResolvedValue({ ...PAID, payment_status: "unpaid" });
    expect(await findPaidDownloadUrl("cs_test_1")).toBeNull();
    retrieveSession.mockResolvedValue({ ...PAID, metadata: { product: "other" } });
    expect(await findPaidDownloadUrl("cs_test_1")).toBeNull();
    retrieveSession.mockRejectedValue(new Error("no such session"));
    expect(await findPaidDownloadUrl("cs_test_1")).toBeNull();
  });

  it("does not ask Stripe about a missing or malformed order id", async () => {
    expect(await findPaidDownloadUrl(undefined)).toBeNull();
    expect(await findPaidDownloadUrl("../customers")).toBeNull();
    expect(retrieveSession).not.toHaveBeenCalled();
  });
});
