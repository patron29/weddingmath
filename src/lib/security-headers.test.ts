import nextConfig from "../../next.config";

describe("security headers", () => {
  it("are sent with every path", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toHaveLength(1);
    expect(rules[0].source).toBe("/(.*)");
    const headers = Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]));
    expect(headers).toMatchObject({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    expect(headers["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    // Needed by the development server only.
    expect(headers["Content-Security-Policy"]).not.toContain("unsafe-eval");
  });

  it("let React's tools run in development only", async () => {
    const env = process.env;
    process.env = { ...env, NODE_ENV: "development" };
    try {
      jest.resetModules();
      const { SECURITY_HEADERS } = await import("./security-headers");
      const policy = SECURITY_HEADERS.find((h) => h.key === "Content-Security-Policy")!.value;
      expect(policy).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
    } finally {
      process.env = env;
    }
  });
});
