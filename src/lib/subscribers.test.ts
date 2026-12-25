import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { signupsOpen, subscriberStore } from "./subscribers";

const original = process.env;
const realFetch = global.fetch;
const fakeFetch = jest.fn();
const GUEST = { email: "guest@example.com", source: "hero", at: "2026-01-02T03:04:05.000Z" };
let folder: string;

function setEnv(values: Record<string, string>) {
  process.env = { ...values } as unknown as NodeJS.ProcessEnv;
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "subscribers-"));
  jest.spyOn(process, "cwd").mockReturnValue(folder);
  fakeFetch.mockReset().mockImplementation(async () => Response.json({ result: 1 }));
  global.fetch = fakeFetch;
});

afterEach(async () => {
  process.env = original;
  global.fetch = realFetch;
  jest.restoreAllMocks();
  await rm(folder, { recursive: true, force: true });
});

describe("file store", () => {
  it("is the choice in development and adds one line for each sign-up", async () => {
    setEnv({ NODE_ENV: "development" });
    const save = subscriberStore()!;
    await save(GUEST);
    await save({ ...GUEST, email: "second@example.com" });
    const lines = (await readFile(path.join(folder, ".data", "subscribers.jsonl"), "utf8")).trimEnd().split("\n");
    expect(lines.map((line) => JSON.parse(line))).toEqual([GUEST, { ...GUEST, email: "second@example.com" }]);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("works in production only when chosen, away from Vercel", () => {
    setEnv({ NODE_ENV: "production" });
    expect(signupsOpen()).toBe(false);
    setEnv({ NODE_ENV: "production", SUBSCRIBER_STORE: " file " });
    expect(signupsOpen()).toBe(true);
    setEnv({ NODE_ENV: "production", SUBSCRIBER_STORE: "file", VERCEL: "1", VERCEL_ENV: "preview" });
    expect(signupsOpen()).toBe(false);
  });

  it("works with settings pulled from Vercel for development", () => {
    setEnv({ NODE_ENV: "development", VERCEL: "1", VERCEL_ENV: "development" });
    expect(signupsOpen()).toBe(true);
  });
});

describe("redis store", () => {
  const REDIS = {
    NODE_ENV: "production",
    SUBSCRIBER_STORE: "redis",
    KV_REST_API_URL: " https://redis.test ",
    KV_REST_API_TOKEN: " fake-token ",
  };

  it("keeps the first record of an address in this site's own list", async () => {
    setEnv(REDIS);
    await subscriberStore()!(GUEST);
    const [url, init] = fakeFetch.mock.calls[0];
    expect(url).toBe("https://redis.test");
    expect(init.headers.Authorization).toBe("Bearer fake-token");
    // Renaming the list would leave the existing sign-ups behind.
    expect(JSON.parse(init.body)).toEqual([
      "HSETNX",
      "weddingmath:subscribers",
      "guest@example.com",
      JSON.stringify(GUEST),
    ]);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it.each(["KV_REST_API_URL", "KV_REST_API_TOKEN"] as const)("is closed without %s", (name) => {
    setEnv({ ...REDIS, [name]: " " });
    expect(signupsOpen()).toBe(false);
  });

  it("fails when the answer is not JSON", async () => {
    setEnv(REDIS);
    fakeFetch.mockImplementation(async () => new Response("<html>", { status: 200 }));
    await expect(subscriberStore()!(GUEST)).rejects.toThrow("Subscriber store answered 200");
  });
});
