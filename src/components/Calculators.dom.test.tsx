/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { BudgetCalculator, QuoteCalculator, SavingsCalculator, VenueCalculator } from "./Calculators";

// These tests type into the real fields and use the real address.
// Calculators.test.tsx covers single cases with the numbers put in directly.

beforeEach(() => {
  // The numbers live in the address, so each test starts from a clean one.
  window.history.replaceState(null, "", "/");
});

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

/** The amount shown beside a name in the answer. Fields share some of the names. */
function amount(name: string) {
  const line = screen.getByText(name, { ignore: "label" }).parentElement!;
  return line.textContent!.replace(name, "");
}

const shown = (text: string | RegExp) => screen.queryByText(text, { ignore: "label" }) !== null;

describe("BudgetCalculator", () => {
  it("splits the starting budget by the typical shares", () => {
    render(<BudgetCalculator />);
    expect(amount("Per guest")).toBe("$250");
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Venue & catering, 45%$13,500",
      "Photo & video, 12%$3,600",
      "Attire & beauty, 9%$2,700",
      "Music & entertainment, 7%$2,100",
      "Flowers & decor, 8%$2,400",
      "Stationery & signage, 3%$900",
      "Cake & desserts, 3%$900",
      "Rings, 4%$1,200",
      "Buffer & surprises, 9%$2,700",
    ]);
  });

  it("draws the largest share across the whole width and the others in proportion", () => {
    render(<BudgetCalculator />);
    const widths = screen.getAllByRole("listitem").map((li) => (li.querySelector("[aria-hidden]") as HTMLElement).style.width);
    expect(widths[0]).toBe("100%");
    // 9 / 45.
    expect(widths[2]).toBe("20%");
  });

  it("counts whole guests, and one when the field is empty", () => {
    render(<BudgetCalculator />);
    type("Guests", "2.9");
    expect(amount("Per guest")).toBe("$15,000");
    type("Guests", "");
    expect(amount("Per guest")).toBe("$30,000");
  });

  it("counts an empty budget as zero and asks for valid numbers below zero", () => {
    render(<BudgetCalculator />);
    type("Total budget", "");
    expect(amount("Per guest")).toBe("$0");
    type("Total budget", "-1");
    expect(shown("Enter valid numbers to see the split.")).toBe(true);
    expect(shown("Per guest")).toBe(false);
  });

  it("opens with the numbers of a shared link and can start over", () => {
    window.history.replaceState(null, "", "/#budget=10000&guests=50");
    render(<BudgetCalculator />);
    expect(amount("Per guest")).toBe("$200");
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(amount("Per guest")).toBe("$250");
    expect(window.location.hash).toBe("");
  });
});

describe("VenueCalculator", () => {
  it("shows the true total for the starting numbers", () => {
    render(<VenueCalculator />);
    // 5000 + 85 x 120 = 15200. Service 20% = 3040. Tax 8% of 18240 = 1459.20.
    expect(amount("True venue total")).toBe("$19,699");
    expect(amount("Venue rental")).toBe("$5,000");
    expect(amount("Catering")).toBe("$10,200");
    expect(amount("Service charge")).toBe("$3,040");
    expect(amount("Tax")).toBe("$1,459");
    expect(amount("Service and tax add")).toBe("$4,499");
    expect(amount("Per guest")).toBe("$164");
  });

  it("follows every field", () => {
    render(<VenueCalculator />);
    type("Venue rental fee", "2000");
    type("Catering per guest", "50");
    type("Guests", "100");
    type("Service charge", "10");
    type("Tax", "10");
    // 7000 + 700 + 770 = 8470.
    expect(amount("True venue total")).toBe("$8,470");
    expect(amount("Service and tax add")).toBe("$1,470");
    expect(amount("Per guest")).toBe("$85");
  });

  it("counts emptied amounts as zero and empty guests as one", () => {
    render(<VenueCalculator />);
    type("Service charge", "");
    type("Tax", "");
    type("Guests", "");
    expect(amount("True venue total")).toBe("$5,085");
    type("Guests", "2.9");
    expect(amount("Catering")).toBe("$170");
    type("Venue rental fee", "");
    type("Catering per guest", "");
    expect(amount("True venue total")).toBe("$0");
    expect(amount("Venue rental")).toBe("$0");
  });

  it("asks for valid numbers below zero", () => {
    render(<VenueCalculator />);
    type("Tax", "-1");
    expect(shown("Enter valid numbers to price the venue.")).toBe(true);
  });
});

describe("SavingsCalculator", () => {
  it("shows the plan for the starting numbers", () => {
    render(<SavingsCalculator />);
    // 25000 / 14 = 1785.71 a month, x 12 / 52 = 412.09 a week. Both rounded up.
    expect(amount("Save per month")).toBe("$1,786");
    expect(amount("Per week")).toBe("$413");
    expect(amount("Already saved")).toBe("$5,000");
    expect(amount("Still to save")).toBe("$25,000");
    expect(shown("You have saved the whole budget.")).toBe(false);
  });

  it("follows every field", () => {
    render(<SavingsCalculator />);
    type("Wedding budget goal", "10000");
    type("Already saved", "4000");
    type("Months until wedding", "2.9");
    expect(amount("Save per month")).toBe("$3,000");
  });

  it("says when the goal is reached", () => {
    render(<SavingsCalculator />);
    type("Already saved", "30000");
    expect(shown("You have saved the whole budget.")).toBe(true);
    expect(amount("Save per month")).toBe("$0");
  });

  it("counts emptied amounts as zero and empty months as one", () => {
    render(<SavingsCalculator />);
    type("Already saved", "");
    type("Months until wedding", "");
    expect(amount("Save per month")).toBe("$30,000");
    expect(amount("Already saved")).toBe("$0");
    type("Wedding budget goal", "");
    expect(amount("Still to save")).toBe("$0");
  });

  it("asks for valid numbers below zero", () => {
    render(<SavingsCalculator />);
    type("Already saved", "-1");
    expect(shown("Enter valid numbers to build the plan.")).toBe(true);
  });
});

describe("QuoteCalculator", () => {
  /** The amount and the remark on one category's line of the answer. */
  function line(category: string) {
    const row = screen.getByText(category, { ignore: "label" }).parentElement!.parentElement!;
    return row.textContent!.replace(category, "");
  }

  it("is on budget with typical amounts before any quote", () => {
    render(<QuoteCalculator />);
    expect(amount("Expected total, on budget")).toBe("$30,000");
    expect(line("Venue & catering")).toBe("$13,500Typical amount, no quote yet");
    expect(screen.getAllByText("Typical amount, no quote yet")).toHaveLength(8);
  });

  it("keeps the buffer aside and asks no quote for it", () => {
    render(<QuoteCalculator />);
    expect(line("Buffer & surprises")).toBe("$2,700Kept aside");
    expect(screen.queryByLabelText("Buffer & surprises")).toBeNull();
  });

  it("puts real quotes in place of typical amounts", () => {
    render(<QuoteCalculator />);
    type("Photo & video", "4600");
    expect(amount("Over budget by")).toBe("$1,000");
    expect(shown(/^Expected total \$31,000\. Typical amounts count where you have no quote\.$/)).toBe(true);
    expect(line("Photo & video")).toBe("$4,600Your quote, $1,000 more than typical");
    type("Cake & desserts", "400");
    expect(amount("Over budget by")).toBe("$500");
    expect(line("Cake & desserts")).toBe("$400Your quote, $500 less than typical");
    type("Photo & video", "3600");
    expect(amount("Under budget by")).toBe("$500");
    expect(line("Photo & video")).toBe("$3,600Your quote, the same as typical");
  });

  it("tells one dollar over from one dollar under", () => {
    render(<QuoteCalculator />);
    type("Rings", "1201");
    expect(amount("Over budget by")).toBe("$1");
    expect(line("Rings")).toBe("$1,201Your quote, $1 more than typical");
    type("Rings", "1199.40");
    expect(amount("Under budget by")).toBe("$1");
    expect(line("Rings")).toBe("$1,199Your quote, $1 less than typical");
  });

  it("counts a quote of zero as a price and an emptied one as no quote", () => {
    render(<QuoteCalculator />);
    type("Rings", "0");
    expect(amount("Under budget by")).toBe("$1,200");
    type("Rings", "");
    expect(amount("Expected total, on budget")).toBe("$30,000");
  });

  it("is on budget when the difference is less than half a dollar", () => {
    render(<QuoteCalculator />);
    type("Photo & video", "3600.30");
    expect(amount("Expected total, on budget")).toBe("$30,000");
    expect(shown("Over budget by")).toBe(false);
    type("Photo & video", "3600.50");
    expect(amount("Over budget by")).toBe("$1");
  });

  it("counts an empty budget as zero and asks for valid numbers below zero", () => {
    render(<QuoteCalculator />);
    type("Total budget", "");
    type("Rings", "100");
    expect(amount("Over budget by")).toBe("$100");
    type("Rings", "-1");
    expect(shown("Enter valid numbers to compare your quotes.")).toBe(true);
  });
});
