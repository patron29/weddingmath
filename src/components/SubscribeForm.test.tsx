/** @jest-environment jsdom */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { SubscribeForm } from "./SubscribeForm";

const realFetch = global.fetch;
const fakeFetch = jest.fn();

/** The parts of a fetch answer the form reads. jsdom has no Response of its own. */
function answer(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  fakeFetch.mockReset();
  global.fetch = fakeFetch;
});

afterEach(() => {
  global.fetch = realFetch;
});

const emailField = () => screen.getByLabelText<HTMLInputElement>("Email address");

function send(email = "guest@example.com") {
  fireEvent.change(emailField(), { target: { value: email } });
  fireEvent.click(screen.getByRole("button"));
}

describe("SubscribeForm", () => {
  it("sends the address with its source, then confirms and empties the field", async () => {
    fakeFetch.mockResolvedValue(answer(200, { ok: true }));
    render(<SubscribeForm source="hero" />);
    send();
    expect((await screen.findByRole("status")).textContent).toMatch(/on the list/);
    expect(emailField().value).toBe("");
    const [url, init] = fakeFetch.mock.calls[0];
    expect(url).toBe("/api/subscribe");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ email: "guest@example.com", source: "hero" });
  });

  it("names the site as the source when none is given", async () => {
    fakeFetch.mockResolvedValue(answer(200, { ok: true }));
    render(<SubscribeForm />);
    send();
    await screen.findByRole("status");
    expect(JSON.parse(fakeFetch.mock.calls[0][1].body).source).toBe("site");
  });

  it("cannot be sent twice while the first request is under way", async () => {
    let finish!: (value: unknown) => void;
    fakeFetch.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(<SubscribeForm />);
    send();
    const button = screen.getByRole<HTMLButtonElement>("button");
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe("Joining…");
    fireEvent.click(button);
    expect(fakeFetch).toHaveBeenCalledTimes(1);
    await act(async () => finish(answer(200, { ok: true })));
    expect(button.disabled).toBe(false);
  });

  it.each([
    ["the server's reason", answer(400, { error: "Enter a valid email address." }), "Enter a valid email address."],
    ["a general message without a reason", answer(500, null), "Could not subscribe. Try again."],
    ["a general message when the answer never says ok", answer(200, {}), "Could not subscribe. Try again."],
    ["a general message when the answer is empty", answer(200, null), "Could not subscribe. Try again."],
    [
      "a general message when the answer is not JSON",
      { ok: false, status: 502, json: () => Promise.reject(new SyntaxError("not JSON")) },
      "Could not subscribe. Try again.",
    ],
  ])("shows %s and keeps the address for another try", async (_name, response, message) => {
    fakeFetch.mockResolvedValue(response);
    render(<SubscribeForm />);
    send();
    expect((await screen.findByRole("alert")).textContent).toBe(message);
    expect(emailField().value).toBe("guest@example.com");
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(false);
  });

  it.each([
    ["an error", new TypeError("Failed to fetch"), "Failed to fetch"],
    ["something that is not an error", "offline", "Something went wrong"],
  ])("reports a failed connection that throws %s", async (_name, thrown, message) => {
    fakeFetch.mockRejectedValue(thrown);
    render(<SubscribeForm />);
    send();
    expect((await screen.findByRole("alert")).textContent).toBe(message);
  });

  it("clears the last error when trying again", async () => {
    fakeFetch.mockResolvedValueOnce(answer(500, null)).mockResolvedValueOnce(answer(200, { ok: true }));
    render(<SubscribeForm />);
    send();
    await screen.findByRole("alert");
    send();
    await screen.findByRole("status");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("asks the browser for a filled-in email address", () => {
    render(<SubscribeForm />);
    expect(emailField().required).toBe(true);
    expect(emailField().type).toBe("email");
  });
});
