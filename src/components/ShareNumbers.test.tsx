/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { ShareNumbers } from "./ShareNumbers";

const writeText = jest.fn();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  // jsdom has no clipboard.
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  window.history.replaceState(null, "", "/calculators/one#old=1");
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
});

const copyButton = () => screen.getByRole("button", { name: "Copy link with these numbers" });

describe("ShareNumbers", () => {
  it("copies a link that holds the numbers and says so", async () => {
    render(<ShareNumbers fragment="rate=125&nights=3" changed reset={() => {}} />);
    expect(screen.getByRole("status").textContent).toBe("");
    fireEvent.click(copyButton());
    expect(await screen.findByText("Link copied.")).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith("http://localhost/calculators/one#rate=125&nights=3");
  });

  it("puts the link in the address bar when the clipboard refuses", async () => {
    writeText.mockRejectedValue(new DOMException("denied", "NotAllowedError"));
    render(<ShareNumbers fragment="rate=125" changed reset={() => {}} />);
    fireEvent.click(copyButton());
    expect(await screen.findByText(/^Could not copy\./)).toBeTruthy();
    expect(window.location.href).toBe("http://localhost/calculators/one#rate=125");
  });

  it("drops the message once the numbers change", async () => {
    const { rerender } = render(<ShareNumbers fragment="rate=1" changed reset={() => {}} />);
    fireEvent.click(copyButton());
    await screen.findByText("Link copied.");
    rerender(<ShareNumbers fragment="rate=2" changed reset={() => {}} />);
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("offers to start over only when a number was changed", () => {
    const reset = jest.fn();
    const { rerender } = render(<ShareNumbers fragment="rate=1" changed={false} reset={reset} />);
    expect(screen.queryByRole("button", { name: "Start over" })).toBeNull();
    rerender(<ShareNumbers fragment="rate=2" changed reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
