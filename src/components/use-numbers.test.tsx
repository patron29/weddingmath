/** @jest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { useNumbers } from "./use-numbers";

const START = { rate: 100, nights: 3 };

function open(address: string) {
  window.history.replaceState(null, "", address);
}

/** What the browser does when a visitor opens another link to the same page. */
function followLink(hash: string) {
  open(hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

beforeEach(() => {
  jest.useFakeTimers();
  open("/calculators/one?ref=mail");
});

afterEach(() => {
  jest.useRealTimers();
});

describe("useNumbers", () => {
  it("starts with the starting values and leaves the address alone", () => {
    const { result } = renderHook(() => useNumbers(START));
    act(() => jest.runAllTimers());
    expect(result.current.values).toEqual(START);
    expect(result.current.share.changed).toBe(false);
    expect(window.location.hash).toBe("");
  });

  it("takes the numbers of a shared link and ignores unknown ones", () => {
    open("#rate=250&other=9");
    const { result } = renderHook(() => useNumbers(START));
    expect(result.current.values).toEqual({ rate: 250, nights: 3 });
    expect(result.current.share.changed).toBe(true);
  });

  it("copies typed numbers to the address once the typing pauses", () => {
    const { result } = renderHook(() => useNumbers(START));
    act(() => result.current.set("rate")(12));
    act(() => jest.advanceTimersByTime(200));
    act(() => result.current.set("rate")(125));
    act(() => jest.advanceTimersByTime(299));
    expect(window.location.hash).toBe("");
    act(() => jest.advanceTimersByTime(1));
    expect(window.location.hash).toBe("#rate=125&nights=3");
    expect(window.location.search).toBe("?ref=mail");
    expect(result.current.values).toEqual({ rate: 125, nights: 3 });
  });

  it("does not touch the address after the calculator is closed", () => {
    const { result, unmount } = renderHook(() => useNumbers(START));
    act(() => result.current.set("rate")(125));
    unmount();
    jest.runAllTimers();
    expect(window.location.hash).toBe("");
  });

  it("lets a newly opened link replace what was typed", () => {
    const { result } = renderHook(() => useNumbers(START));
    act(() => result.current.set("nights")(9));
    act(() => followLink("#rate=80"));
    expect(result.current.values).toEqual({ rate: 80, nights: 3 });
  });

  it("starts over: starting values, clean address, and no late write", () => {
    open("#rate=250");
    const { result } = renderHook(() => useNumbers(START));
    act(() => result.current.set("nights")(9));
    act(() => result.current.share.reset());
    act(() => jest.runAllTimers());
    expect(result.current.values).toEqual(START);
    expect(result.current.share.changed).toBe(false);
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      "/calculators/one?ref=mail"
    );
  });

  it("uses the starting values on the server, where there is no address", () => {
    open("#rate=250");
    function Probe() {
      return <p>{useNumbers(START).values.rate}</p>;
    }
    expect(renderToStaticMarkup(<Probe />)).toBe("<p>100</p>");
  });
});
