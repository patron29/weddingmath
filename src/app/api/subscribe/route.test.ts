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
});
