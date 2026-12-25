import { renderToStaticMarkup } from "react-dom/server";
import { SavingsCalculator } from "./Calculators";

// The numbers a visitor typed, on top of the starting values.
let typed: Record<string, number> = {};
jest.mock("@/components/use-numbers", () => ({
  useNumbers: (start: Record<string, number>) => ({
    values: { ...start, ...typed },
    set: () => () => {},
    share: { fragment: "", changed: false, reset: () => {} },
  }),
}));

function textOf(calculator: React.ReactElement, numbers: Record<string, number>) {
  typed = numbers;
  return renderToStaticMarkup(calculator).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}

describe("savings calculator", () => {
  it("rounds up, so the amounts shown reach the goal", () => {
    // 1,000 / 3 = 333.33 a month, 76.92 a week.
    const text = textOf(<SavingsCalculator />, { goal: 1000, saved: 0, months: 3 });
    expect(text).toContain("Save per month $334");
    expect(text).toContain("Per week $77");
  });

  it("asks for nothing more once the goal is saved", () => {
    const text = textOf(<SavingsCalculator />, { goal: 1000, saved: 1000, months: 3 });
    expect(text).toContain("Save per month $0");
  });
});
