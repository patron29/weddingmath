/** True on a Vercel deployment, not in development with pulled settings. */
export function onVercel(): boolean {
  return Boolean(process.env.VERCEL) && process.env.VERCEL_ENV !== "development";
}

/**
 * The public address of this site, without a trailing slash. Used for the
 * sitemap, robots file, canonical links, and checkout return addresses.
 *
 * Order: NEXT_PUBLIC_SITE_URL, then the address Vercel provides, then
 * localhost in development only. A production build with no address fails
 * here instead of publishing links to localhost.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    let url: URL;
    try {
      url = new URL(configured);
    } catch {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL must be a full address, like https://example.com"
      );
    }
    if (onVercel() && url.hostname === "localhost") {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL points at localhost on Vercel. Set it to the public address, or remove it to use the address Vercel provides."
      );
    }
    return configured.replace(/\/+$/, "");
  }

  const vercelHost =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      : process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "No public site address. Set NEXT_PUBLIC_SITE_URL before building (http://localhost:3000 is fine for a local build)."
    );
  }
  return "http://localhost:3000";
}
