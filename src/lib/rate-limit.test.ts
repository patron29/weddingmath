import { isValidEmail, rateLimit } from "./rate-limit";

describe("rateLimit", () => {
  it("allows up to the limit, then says how long to wait", () => {
    expect(rateLimit("a", 2, 1000, 5000)).toEqual({ allowed: true, retryAfterMs: 0 });
    expect(rateLimit("a", 2, 1000, 5100)).toEqual({ allowed: true, retryAfterMs: 0 });
    expect(rateLimit("a", 2, 1000, 5400)).toEqual({ allowed: false, retryAfterMs: 600 });
  });

  it("opens again exactly when the window ends", () => {
    rateLimit("b", 1, 1000, 5000);
    expect(rateLimit("b", 1, 1000, 5999)).toEqual({ allowed: false, retryAfterMs: 1 });
    expect(rateLimit("b", 1, 1000, 6000).allowed).toBe(true);
    expect(rateLimit("b", 1, 1000, 6001).allowed).toBe(false);
  });

  it("counts each visitor apart", () => {
    rateLimit("c", 1, 1000, 5000);
    expect(rateLimit("c", 1, 1000, 5000).allowed).toBe(false);
    expect(rateLimit("d", 1, 1000, 5000).allowed).toBe(true);
  });

  it("uses the clock when no time is given", () => {
    jest.spyOn(Date, "now").mockReturnValueOnce(1000).mockReturnValueOnce(1200);
    rateLimit("e", 1, 1000);
    expect(rateLimit("e", 1, 1000).retryAfterMs).toBe(800);
    jest.restoreAllMocks();
  });
});

describe("isValidEmail", () => {
  it.each(["guest@example.com", " guest@example.com ", "first.last+tag@mail.example.com", "guest@example.co"])("accepts %p", (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(["", "guest", "guest@", "@example.com", "guest@example", "guest@example.c", "a b@example.com", "a@b@example.com"])(
    "refuses %p",
    (email) => {
      expect(isValidEmail(email)).toBe(false);
    }
  );
});
