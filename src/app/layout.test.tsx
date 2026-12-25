// The build replaces these: fonts are downloaded and styles are compiled.
jest.mock("next/font/google", () => {
  const font = ({ variable }: { variable: string }) => ({ variable });
  return { Figtree: font, Gloock: font };
});
jest.mock("./globals.css", () => ({}));

const original = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://site.example" };
});

afterEach(() => {
  process.env = original;
});

describe("layout", () => {
  it("puts the page between the main menu and the footer menu", async () => {
    // Loaded together, so both use the same copy of React.
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: RootLayout } = await import("./layout");
    const html = renderToStaticMarkup(
      <RootLayout>
        <p>The page</p>
      </RootLayout>
    );
    expect(html).toContain('<html lang="en"');
    expect(html).toMatch(/<main[^>]*><p>The page<\/p><\/main>/);
    for (const name of ["Main", "Footer"]) {
      const menu = html.match(new RegExp(`<nav aria-label="${name}".*?</nav>`))![0];
      expect(Array.from(menu.matchAll(/href="([^"]+)"/g), (m) => m[1])).toEqual([
        "/calculators",
        "/calculators/venue-cost",
        "/toolkit",
      ]);
    }
  });

  it("builds page addresses on the site's own address", async () => {
    const { metadata } = await import("./layout");
    expect(String(metadata.metadataBase)).toBe("https://site.example/");
    expect(metadata.alternates?.canonical).toBe("./");
    expect(metadata.title).toMatchObject({ template: "%s | WeddingMath" });
  });

  it("stops a production build without an address", async () => {
    process.env = { NODE_ENV: "production" };
    await expect(import("./layout")).rejects.toThrow(/NEXT_PUBLIC_SITE_URL/);
  });
});
