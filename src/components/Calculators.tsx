"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { Answer, CalculatorLayout, Field, Note, Parts, Row } from "@/components/calculator-parts";
import {
  allocateBudget,
  compareQuotes,
  costPerGuest,
  venueQuote,
  savingsPlan,
  DEFAULT_ALLOCATION,
  formatUsd,
} from "@/lib/calc";
import { useNumbers } from "@/components/use-numbers";

export function BudgetCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ budget: 30000, guests: 120 });
  const { budget, guests } = values;
  const lines = useMemo(() => {
    try {
      return allocateBudget(budget || 0);
    } catch {
      return [];
    }
  }, [budget]);
  const perGuest = useMemo(() => {
    try {
      return costPerGuest(budget || 0, Math.max(1, Math.trunc(guests) || 1));
    } catch {
      return 0;
    }
  }, [budget, guests]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Total budget" prefix="$" value={budget} onChange={set("budget")} step={500} />
          <Field label="Guests" value={guests} onChange={set("guests")} />
          <p className="col-span-2">
            The split on this page is a typical one.{" "}
            <Link href="/calculators/quote-comparison" className="link">
              Compare your real quotes with it.
            </Link>
          </p>
        </>
      }
    >
      {lines.length > 0 ? (
        <>
          <Answer label="Per guest" value={formatUsd(perGuest)} />
          <ul className="mt-6 space-y-3">
            {lines.map((l) => (
              <li key={l.key}>
                <div className="flex items-baseline justify-between gap-4">
                  <span>
                    {l.label}, {l.pct}%
                  </span>
                  <span className="font-semibold tabular-nums">{formatUsd(l.amount)}</span>
                </div>
                {/* The largest share, 45%, fills the width. */}
                <div aria-hidden className="mt-1 h-2 rounded-full bg-one" style={{ width: `${(l.pct / 45) * 100}%` }} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Note>Enter valid numbers to see the split.</Note>
      )}
    </CalculatorLayout>
  );
}

export function VenueCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ fee: 5000, perGuest: 85, guests: 120, service: 20, tax: 8 });
  const { fee, perGuest, guests, service, tax } = values;
  const r = useMemo(() => {
    try {
      return venueQuote({
        rentalFee: fee || 0,
        cateringPerGuest: perGuest || 0,
        guests: Math.max(1, Math.trunc(guests) || 1),
        servicePct: service || 0,
        taxPct: tax || 0,
      });
    } catch {
      return null;
    }
  }, [fee, perGuest, guests, service, tax]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Venue rental fee" prefix="$" value={fee} onChange={set("fee")} step={100} />
          <Field label="Catering per guest" prefix="$" value={perGuest} onChange={set("perGuest")} />
          <Field label="Guests" value={guests} onChange={set("guests")} />
          <Field label="Service charge" suffix="%" value={service} onChange={set("service")} />
          <Field label="Tax" suffix="%" value={tax} onChange={set("tax")} step={0.5} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="True venue total" value={formatUsd(r.total)} />
          <Parts
            parts={[
              { label: "Venue rental", amount: fee || 0, tone: "four" },
              { label: "Catering", amount: r.catering, tone: "one" },
              { label: "Service charge", amount: r.service, tone: "two" },
              { label: "Tax", amount: r.tax, tone: "three" },
            ]}
          />
          <Row label="Service and tax add" value={formatUsd(r.service + r.tax)} />
          <Row label="Per guest" value={formatUsd(r.perGuest)} />
        </>
      ) : (
        <Note>Enter valid numbers to price the venue.</Note>
      )}
    </CalculatorLayout>
  );
}

export function SavingsCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ goal: 30000, saved: 5000, months: 14 });
  const { goal, saved, months } = values;
  const r = useMemo(() => {
    try {
      return savingsPlan({
        goal: goal || 0,
        alreadySaved: saved || 0,
        months: Math.max(1, Math.trunc(months) || 1),
      });
    } catch {
      return null;
    }
  }, [goal, saved, months]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Wedding budget goal" prefix="$" value={goal} onChange={set("goal")} step={500} />
          <Field label="Already saved" prefix="$" value={saved} onChange={set("saved")} step={500} />
          <Field label="Months until wedding" value={months} onChange={set("months")} />
        </>
      }
    >
      {r ? (
        <>
          {/* Rounded up: a dollar less would miss the goal. */}
          <Answer label="Save per month" value={formatUsd(Math.ceil(r.perMonth))} />
          <Parts
            parts={[
              { label: "Already saved", amount: saved || 0, tone: "two" },
              { label: "Still to save", amount: r.remaining, tone: "one" },
            ]}
          />
          <Row label="Per week" value={formatUsd(Math.ceil(r.perWeek))} />
          {r.remaining === 0 && <Note>You have saved the whole budget.</Note>}
        </>
      ) : (
        <Note>Enter valid numbers to build the plan.</Note>
      )}
    </CalculatorLayout>
  );
}

// The buffer is money kept aside, so nobody sends a quote for it.
const QUOTED = DEFAULT_ALLOCATION.filter((c) => c.key !== "buffer");
const NO_QUOTES = Object.fromEntries(QUOTED.map((c) => [c.key, NaN]));

export function QuoteCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers<Record<string, number>>({ budget: 30000, ...NO_QUOTES });
  const { budget, ...quotes } = values;
  let r = null;
  try {
    r = compareQuotes(
      budget || 0,
      Object.fromEntries(Object.entries(quotes).map(([key, n]) => [key, Number.isFinite(n) ? n : null]))
    );
  } catch {
    // A number below zero: the note below asks for valid numbers.
  }
  // Amounts are shown in whole dollars, so a few cents are not "over budget by $0".
  const onBudget = r !== null && Math.abs(r.left) < 0.5;
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <div className="col-span-2">
            <Field label="Total budget" prefix="$" value={budget} onChange={set("budget")} step={500} />
          </div>
          <p className="col-span-2">Add the quotes you have. Leave the rest empty.</p>
          {QUOTED.map((c) => (
            <Field key={c.key} label={c.label} prefix="$" value={quotes[c.key]} onChange={set(c.key)} step={50} />
          ))}
        </>
      }
    >
      {r ? (
        <>
          {onBudget ? (
            <Answer label="Expected total, on budget" value={formatUsd(r.expectedTotal)} />
          ) : (
            <Answer label={r.left < 0 ? "Over budget by" : "Under budget by"} value={formatUsd(Math.abs(r.left))} />
          )}
          <p className="mt-2 mb-5">
            {!onBudget && `Expected total ${formatUsd(r.expectedTotal)}. `}
            Typical amounts count where you have no quote.
          </p>
          {r.lines.map((l) => (
            <div key={l.key} className="border-t border-white/20 py-2.5">
              <div className="flex items-baseline justify-between gap-4">
                <span>{l.label}</span>
                <span className="min-w-0 font-semibold wrap-anywhere tabular-nums">{formatUsd(l.quote ?? l.amount)}</span>
              </div>
              <p className="text-base">{l.key === "buffer" ? "Kept aside" : quoteNote(l.quote, l.amount)}</p>
            </div>
          ))}
        </>
      ) : (
        <Note>Enter valid numbers to compare your quotes.</Note>
      )}
    </CalculatorLayout>
  );
}

function quoteNote(quote: number | null, typical: number): string {
  if (quote === null) return "Typical amount, no quote yet";
  const difference = Math.round(quote - typical);
  if (difference === 0) return "Your quote, the same as typical";
  return `Your quote, ${formatUsd(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than typical`;
}
