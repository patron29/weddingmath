import {
  allocateBudget,
  compareQuotes,
  costPerGuest,
  venueQuote,
  savingsPlan,
  formatUsd,
} from "./calc";

describe("allocateBudget", () => {
  it("splits the budget by the default percentages", () => {
    const lines = allocateBudget(30000);
    const venue = lines.find((l) => l.key === "venue-catering");
    expect(venue?.amount).toBe(13500);
    const total = lines.reduce((s, l) => s + l.amount, 0);
    expect(total).toBe(30000);
  });

  it("rejects a negative budget", () => {
    expect(() => allocateBudget(-1)).toThrow(RangeError);
  });
});

describe("costPerGuest", () => {
  it("divides budget by guests", () => {
    expect(costPerGuest(30000, 120)).toBe(250);
  });

  it("rejects zero guests", () => {
    expect(() => costPerGuest(30000, 0)).toThrow(RangeError);
  });
});

describe("venueQuote", () => {
  it("adds service charge then tax", () => {
    const r = venueQuote({
      rentalFee: 5000,
      cateringPerGuest: 85,
      guests: 120,
      servicePct: 20,
      taxPct: 8,
    });
    expect(r.catering).toBe(10200);
    expect(r.subtotal).toBe(15200);
    expect(r.service).toBe(3040);
    expect(r.tax).toBe(1459.2);
    expect(r.total).toBe(19699.2);
    expect(r.perGuest).toBe(164.16);
  });

  it("handles zero tax and service", () => {
    const r = venueQuote({
      rentalFee: 3000,
      cateringPerGuest: 50,
      guests: 50,
      servicePct: 0,
      taxPct: 0,
    });
    expect(r.total).toBe(5500);
  });
});

describe("savingsPlan", () => {
  it("computes the monthly amount still needed", () => {
    const r = savingsPlan({ goal: 30000, alreadySaved: 6000, months: 12 });
    expect(r.remaining).toBe(24000);
    expect(r.perMonth).toBe(2000);
    // 12 months is 52 weeks, and 24000 / 52 = 461.54.
    expect(r.perWeek).toBe(461.54);
  });

  it("treats an over-saved goal as complete", () => {
    const r = savingsPlan({ goal: 10000, alreadySaved: 12000, months: 6 });
    expect(r.remaining).toBe(0);
    expect(r.perMonth).toBe(0);
  });

  it("rejects invalid months", () => {
    expect(() => savingsPlan({ goal: 1000, alreadySaved: 0, months: 0 })).toThrow(
      RangeError
    );
  });
});

describe("formatUsd", () => {
  it("formats whole dollars", () => {
    expect(formatUsd(1234.56)).toBe("$1,235");
    expect(formatUsd(Infinity)).toBe("—");
  });

  it("shows a minus sign only when there is an amount behind it", () => {
    expect(formatUsd(-0.4)).toBe("$0");
    expect(formatUsd(-1234.56)).toBe("-$1,235");
  });
});

describe("compareQuotes", () => {
  it("is on budget before any quote arrives", () => {
    const r = compareQuotes(30000, {});
    expect(r.expectedTotal).toBe(30000);
    expect(r.left).toBe(0);
    expect(r.lines.every((l) => l.quote === null)).toBe(true);
  });

  it("stays on budget when the budget has cents", () => {
    for (const budget of [30000.55, 12345.67, 999.99]) {
      expect(compareQuotes(budget, {}).left).toBe(0);
    }
  });

  it("uses real quotes and typical amounts for the rest", () => {
    // Photo is typically 3600 and cake 900.
    const r = compareQuotes(30000, { "photo-video": 4600, cake: 400, music: null });
    expect(r.expectedTotal).toBe(30500);
    expect(r.left).toBe(-500);
  });

  it("counts a quote of zero as a real price", () => {
    expect(compareQuotes(30000, { rings: 0 }).left).toBe(1200);
  });

  it("rejects a quote below zero", () => {
    expect(() => compareQuotes(30000, { cake: -1 })).toThrow(RangeError);
  });
});
