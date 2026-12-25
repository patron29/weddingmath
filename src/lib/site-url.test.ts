import { siteUrl } from "./site-url";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const original = process.env;

function setEnv(values: Record<string, string>) {
  process.env = { ...values } as unknown as NodeJS.ProcessEnv;
}

afterEach(() => {
  process.env = original;
});

describe("siteUrl", () => {
  it("prefers the configured address, without a trailing slash", () => {
    setEnv({
      NODE_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://example.com/",
      VERCEL_URL: "x.vercel.app",
    });
    expect(siteUrl()).toBe("https://example.com");
  });

  it("uses the production address Vercel provides", () => {
    setEnv({
      NODE_ENV: "production",
      VERCEL: "1",
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "site.example",
      VERCEL_URL: "site-abc.vercel.app",
    });
    expect(siteUrl()).toBe("https://site.example");
  });

  it("uses the deployment address in production when there is no production address", () => {
    setEnv({ NODE_ENV: "production", VERCEL: "1", VERCEL_ENV: "production", VERCEL_URL: "site-abc.vercel.app" });
    expect(siteUrl()).toBe("https://site-abc.vercel.app");
  });

  it("uses the deployment address on a preview", () => {
    setEnv({
      NODE_ENV: "production",
      VERCEL: "1",
      VERCEL_ENV: "preview",
      VERCEL_PROJECT_PRODUCTION_URL: "site.example",
      VERCEL_URL: "site-abc.vercel.app",
    });
    expect(siteUrl()).toBe("https://site-abc.vercel.app");
  });

  it("fails a production build that has no address", () => {
    setEnv({ NODE_ENV: "production" });
    expect(() => siteUrl()).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() => robots()).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() => sitemap()).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("accepts localhost for a production build on your own computer", () => {
    setEnv({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" });
    expect(siteUrl()).toBe("http://localhost:3000");
  });

  it("refuses localhost on Vercel and an address without a scheme", () => {
    setEnv({
      NODE_ENV: "production",
      VERCEL: "1",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    });
    expect(() => siteUrl()).toThrow(/localhost/);
    setEnv({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "example.com" });
    expect(() => siteUrl()).toThrow(/full address/);
  });

  it("falls back to localhost in development only", () => {
    setEnv({ NODE_ENV: "development" });
    expect(siteUrl()).toBe("http://localhost:3000");
  });
});
