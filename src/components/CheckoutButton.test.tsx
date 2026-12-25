/** @jest-environment jsdom */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CheckoutButton } from "./CheckoutButton";
import { TOOLKIT } from "@/lib/toolkit";

const realFetch = global.fetch;
const fakeFetch = jest.fn();

/** The parts of a fetch answer the button reads. jsdom has no Response of its own. */
function answer(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  fakeFetch.mockReset();
  global.fetch = fakeFetch;
  window.history.replaceState(null, "", "/toolkit");
});

afterEach(() => {
  global.fetch = realFetch;
});

describe("CheckoutButton", () => {
  it("names the product and the price that checkout charges", () => {
    render(<CheckoutButton />);
    const name = screen.getByRole("button").textContent;
    expect(name).toContain(TOOLKIT.name);
    expect(name).toContain(`$${TOOLKIT.priceCents / 100}`);
  });

  it("goes to the checkout address and stays busy on the way", async () => {
    // jsdom follows only addresses within the page, so the fake checkout is one.
    fakeFetch.mockResolvedValue(answer(200, { url: "http://localhost/toolkit#checkout" }));
    render(<CheckoutButton label="Buy" />);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Buy" });
    fireEvent.click(button);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe("Opening checkout…");
    await waitFor(() => expect(window.location.hash).toBe("#checkout"));
    expect(fakeFetch).toHaveBeenCalledWith("/api/checkout", { method: "POST" });
    fireEvent.click(button);
    expect(fakeFetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["the server's reason", answer(503, { error: "Not on sale yet." }), "Not on sale yet."],
    ["that nothing was charged without a reason", answer(500, null), /You have not been charged\./],
    ["that nothing was charged for an empty answer", answer(200, null), /You have not been charged\./],
    ["that nothing was charged without an address", answer(200, { url: null }), /You have not been charged\./],
    [
      "that nothing was charged when the answer is not JSON",
      { ok: false, status: 502, json: () => Promise.reject(new SyntaxError("not JSON")) },
      /You have not been charged\./,
    ],
  ])("says %s and can be tried again", async (_name, response, message) => {
    fakeFetch.mockResolvedValue(response);
    render(<CheckoutButton label="Buy" />);
    fireEvent.click(screen.getByRole("button"));
    expect((await screen.findByRole("alert")).textContent).toMatch(message);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Buy" }).disabled).toBe(false);
    expect(window.location.hash).toBe("");
  });

  it.each([
    ["an error", new TypeError("Failed to fetch"), "Failed to fetch"],
    ["something that is not an error", "offline", "Something went wrong"],
  ])("reports a failed connection that throws %s", async (_name, thrown, message) => {
    fakeFetch.mockRejectedValue(thrown);
    render(<CheckoutButton />);
    fireEvent.click(screen.getByRole("button"));
    expect((await screen.findByRole("alert")).textContent).toBe(message);
  });
});
