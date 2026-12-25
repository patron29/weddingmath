// Pure wedding-budget math shared by the calculators and tests.

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function assertNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative number`);
  }
}

export interface BudgetCategory {
  key: string;
  label: string;
  pct: number;
}

/** Typical allocation shares (of total budget) used as the default plan. */
export const DEFAULT_ALLOCATION: BudgetCategory[] = [
  { key: "venue-catering", label: "Venue & catering", pct: 45 },
  { key: "photo-video", label: "Photo & video", pct: 12 },
  { key: "attire-beauty", label: "Attire & beauty", pct: 9 },
  { key: "music", label: "Music & entertainment", pct: 7 },
  { key: "flowers-decor", label: "Flowers & decor", pct: 8 },
  { key: "stationery", label: "Stationery & signage", pct: 3 },
  { key: "cake", label: "Cake & desserts", pct: 3 },
  { key: "rings", label: "Rings", pct: 4 },
  { key: "buffer", label: "Buffer & surprises", pct: 9 },
];

export interface AllocationLine extends BudgetCategory {
  amount: number;
}

export function allocateBudget(totalBudget: number): AllocationLine[] {
  assertNonNegative("totalBudget", totalBudget);
  const lines = DEFAULT_ALLOCATION.map((c) => ({
    ...c,
    amount: round2((totalBudget * c.pct) / 100),
  }));
  // Rounding each line can leave a few cents over; the buffer takes them.
  const spare = totalBudget - lines.reduce((sum, l) => sum + l.amount, 0);
  return lines.map((l) => (l.key === "buffer" ? { ...l, amount: round2(l.amount + spare) } : l));
}

export interface QuoteLine extends AllocationLine {
  /** The real price, or null while there is none. */
  quote: number | null;
}

export interface QuoteComparison {
  lines: QuoteLine[];
  /** Real prices where known, typical amounts for the rest. */
  expectedTotal: number;
  /** Below zero when the plan is over budget. */
  left: number;
}

/** The budget with real quotes in place of the typical amounts. */
export function compareQuotes(totalBudget: number, quotes: Record<string, number | null>): QuoteComparison {
  const lines = allocateBudget(totalBudget).map((line) => {
    const quote = quotes[line.key] ?? null;
    if (quote !== null) assertNonNegative(line.key, quote);
    return { ...line, quote };
  });
  const expectedTotal = round2(lines.reduce((sum, l) => sum + (l.quote ?? l.amount), 0));
  return { lines, expectedTotal, left: round2(totalBudget - expectedTotal) };
}

export function costPerGuest(totalBudget: number, guests: number): number {
  assertNonNegative("totalBudget", totalBudget);
  if (!Number.isInteger(guests) || guests < 1) {
    throw new RangeError("guests must be a positive integer");
  }
  return round2(totalBudget / guests);
}

export interface VenueQuoteInput {
  rentalFee: number;
  cateringPerGuest: number;
  guests: number;
  servicePct: number;
  taxPct: number;
}

export interface VenueQuoteResult {
  catering: number;
  subtotal: number;
  service: number;
  tax: number;
  total: number;
  perGuest: number;
}

/** True venue cost once service charge and tax land on top. */
export function venueQuote(input: VenueQuoteInput): VenueQuoteResult {
  assertNonNegative("rentalFee", input.rentalFee);
  assertNonNegative("cateringPerGuest", input.cateringPerGuest);
  assertNonNegative("servicePct", input.servicePct);
  assertNonNegative("taxPct", input.taxPct);
  if (!Number.isInteger(input.guests) || input.guests < 1) {
    throw new RangeError("guests must be a positive integer");
  }
  const catering = input.cateringPerGuest * input.guests;
  const subtotal = input.rentalFee + catering;
  const service = (subtotal * input.servicePct) / 100;
  const tax = ((subtotal + service) * input.taxPct) / 100;
  const total = subtotal + service + tax;
  return {
    catering: round2(catering),
    subtotal: round2(subtotal),
    service: round2(service),
    tax: round2(tax),
    total: round2(total),
    perGuest: round2(total / input.guests),
  };
}

export interface SavingsPlanInput {
  goal: number;
  alreadySaved: number;
  months: number;
}

export interface SavingsPlanResult {
  remaining: number;
  perMonth: number;
  perWeek: number;
}

/** Monthly savings needed to hit the wedding fund goal in time. */
export function savingsPlan(input: SavingsPlanInput): SavingsPlanResult {
  assertNonNegative("goal", input.goal);
  assertNonNegative("alreadySaved", input.alreadySaved);
  if (!Number.isInteger(input.months) || input.months < 1) {
    throw new RangeError("months must be a positive integer");
  }
  const remaining = Math.max(0, input.goal - input.alreadySaved);
  const perMonth = remaining / input.months;
  return {
    remaining: round2(remaining),
    perMonth: round2(perMonth),
    perWeek: round2((perMonth * 12) / 52),
  };
}

/** Format a number as whole-dollar USD. */
export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    // No minus sign on an amount that rounds to zero.
    signDisplay: "negative",
  }).format(n);
}
