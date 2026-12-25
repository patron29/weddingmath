import { NextRequest } from "next/server";
import { signupsOpen } from "@/lib/subscribers";
import { POST } from "./route";

const original = process.env;
const realFetch = global.fetch;
const fakeFetch = jest.fn();
let visitor = 0;

function setEnv(values: Record<string, string>) {
  process.env = { NODE_ENV: "production", ...values } as unknown as NodeJS.ProcessEnv;
}

function signup(body: unknown) {
  return POST(
    new NextRequest("http://test.local/api/subscribe", {
      method: "POST",
      headers: { "x-forwarded-for": `10.0.0.${++visitor}` },
      body: JSON.stringify(body),
    })
  );
}

const REDIS = {
  SUBSCRIBER_STORE: "redis",
  KV_REST_API_URL: "https://redis.test",
  KV_REST_API_TOKEN: "fake-token",
};

beforeEach(() => {
  fakeFetch.mockReset();
  global.fetch = fakeFetch;
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  process.env = original;
  global.fetch = realFetch;
  jest.restoreAllMocks();
});

describe("subscribe", () => {
  it.each([
    ["nothing is configured", {}],
    ["the file store is chosen on Vercel", { SUBSCRIBER_STORE: "file", VERCEL: "1" }],
    ["redis is chosen without its address", { SUBSCRIBER_STORE: "redis" }],
    ["the store name is unknown", { SUBSCRIBER_STORE: "typo" }],
  ])("refuses and hides the form when %s", async (_name, env) => {
    setEnv(env as Record<string, string>);
    expect(signupsOpen()).toBe(false);
    const res = await signup({ email: "guest@example.com" });
    expect(res.status).toBe(503);
    expect((await res.json()).ok).toBeUndefined();
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("stores the address in redis before saying ok", async () => {
    setEnv(REDIS);
    fakeFetch.mockResolvedValue(Response.json({ result: 1 }));
    expect(signupsOpen()).toBe(true);
    const res = await signup({ email: " Guest@Example.com ", source: "hero" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const [url, init] = fakeFetch.mock.calls[0];
    expect(url).toBe("https://redis.test");
    const [command, , email, record] = JSON.parse(init.body);
    expect(command).toBe("HSETNX");
    expect(email).toBe("guest@example.com");
    expect(JSON.parse(record)).toMatchObject({ email: "guest@example.com", source: "hero" });
  });

  it("accepts someone who is already on the list", async () => {
    setEnv(REDIS);
    fakeFetch.mockResolvedValue(Response.json({ result: 0 }));
    expect((await signup({ email: "guest@example.com" })).status).toBe(200);
  });

  it.each([
    ["an error status", () => Promise.resolve(Response.json({ error: "no" }, { status: 401 }))],
    ["an unexpected body", () => Promise.resolve(Response.json({}))],
    ["a network failure", () => Promise.reject(new Error("down"))],
  ])("never says ok when the store gives %s", async (_name, answer) => {
    setEnv(REDIS);
    fakeFetch.mockImplementation(answer);
    const res = await signup({ email: "guest@example.com" });
    expect(res.status).toBe(500);
    expect((await res.json()).ok).toBeUndefined();
  });

  it("rejects a missing or invalid address", async () => {
    setEnv(REDIS);
    expect((await signup(null)).status).toBe(400);
    expect((await signup({ email: "nope" })).status).toBe(400);
    expect((await signup({ email: `${"a".repeat(260)}@example.com` })).status).toBe(400);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("accepts an address of 254 characters and refuses one more", async () => {
    setEnv(REDIS);
    fakeFetch.mockImplementation(async () => Response.json({ result: 1 }));
    const ending = "@example.com";
    expect((await signup({ email: "a".repeat(254 - ending.length) + ending })).status).toBe(200);
    expect((await signup({ email: "a".repeat(255 - ending.length) + ending })).status).toBe(400);
  });

  it("rejects a body that is not JSON", async () => {
    setEnv(REDIS);
    const res = await POST(
      new NextRequest("http://test.local/api/subscribe", {
        method: "POST",
        headers: { "x-forwarded-for": `10.0.0.${++visitor}` },
        body: "email=guest@example.com",
      })
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Invalid request.");
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it.each([
    ["is missing", undefined, "site"],
    ["is not text", 7, "site"],
    ["is longer than 40 characters", "x".repeat(41), "site"],
    ["is 40 characters", "x".repeat(40), "x".repeat(40)],
  ])("keeps a known source when the source %s", async (_name, source, stored) => {
    setEnv(REDIS);
    fakeFetch.mockResolvedValue(Response.json({ result: 1 }));
    expect((await signup({ email: "guest@example.com", source })).status).toBe(200);
    const [, , , record] = JSON.parse(fakeFetch.mock.calls[0][1].body);
    expect(JSON.parse(record).source).toBe(stored);
  });

  it("limits one visitor to 5 attempts a minute, and nobody else", async () => {
    setEnv(REDIS);
    fakeFetch.mockImplementation(async () => Response.json({ result: 1 }));
    const now = jest.spyOn(Date, "now").mockReturnValue(1_000_000);
    const from = (address?: string) =>
      POST(
        new NextRequest("http://test.local/api/subscribe", {
          method: "POST",
          headers: address ? { "x-forwarded-for": address } : {},
          body: JSON.stringify({ email: "guest@example.com" }),
        })
      );
    for (let i = 0; i < 5; i++) expect((await from("10.1.0.1, 10.9.9.9")).status).toBe(200);
    now.mockReturnValue(1_015_500);
    const refused = await from("10.1.0.1");
    expect(refused.status).toBe(429);
    expect(refused.headers.get("Retry-After")).toBe("45");
    expect(fakeFetch).toHaveBeenCalledTimes(5);
    // Visitors without an address share one count of their own.
    expect((await from()).status).toBe(200);
    now.mockReturnValue(1_060_000);
    expect((await from("10.1.0.1")).status).toBe(200);
  });
});
