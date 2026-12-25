import { prerender } from "react-dom/static";
import { findPaidDownloadUrl } from "@/lib/toolkit-order";
import ToolkitSuccessPage, { metadata } from "./page";

// The lookup itself, with Stripe faked, is tested in src/lib/toolkit.test.tsx.
jest.mock("@/lib/toolkit-order", () => ({ findPaidDownloadUrl: jest.fn() }));
const lookup = jest.mocked(findPaidDownloadUrl);

async function page(query: { session_id?: string | string[] }) {
  const { prelude } = await prerender(<ToolkitSuccessPage searchParams={Promise.resolve(query)} />);
  return new Response(prelude).text();
}

beforeEach(() => {
  lookup.mockReset();
});

describe("order page", () => {
  it("gives the download link for a paid order", async () => {
    lookup.mockResolvedValue("https://files.example/toolkit.zip");
    const html = await page({ session_id: "cs_test_1" });
    expect(lookup).toHaveBeenCalledWith("cs_test_1");
    expect(html).toContain("Thank you.");
    expect(html).toMatch(/<a href="https:\/\/files\.example\/toolkit\.zip"[^>]*>Download the Toolkit<\/a>/);
  });

  it("gives no link, and says what to do, when no paid order is found", async () => {
    lookup.mockResolvedValue(null);
    const html = await page({});
    expect(lookup).toHaveBeenCalledWith(undefined);
    expect(html).toContain("We could not confirm a paid order.");
    expect(html).toContain("reload this page in a minute");
    expect(html).not.toContain("Download the Toolkit");
  });

  it("stays out of search engines", () => {
    expect(metadata.robots).toEqual({ index: false });
  });
});
