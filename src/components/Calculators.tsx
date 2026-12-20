"use client";

import { useMemo, useState } from "react";
import { Answer, CalculatorLayout, Field, Note, Parts, Row } from "@/components/calculator-parts";
import {
  allocateBudget,
  costPerGuest,
  venueQuote,
  savingsPlan,
  formatUsd,
} from "@/lib/calc";

export function BudgetCalculator() {
  const [budget, setBudget] = useState(30000);
  const [guests, setGuests] = useState(120);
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
      fields={
        <>
          <Field label="Total budget" prefix="$" value={budget} onChange={setBudget} step={500} />
          <Field label="Guests" value={guests} onChange={setGuests} />
          <p className="col-span-2">The split on this page is a typical one. Compare your real quotes with it.</p>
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

export function VenueCalculator() {
  const [fee, setFee] = useState(5000);
  const [perGuest, setPerGuest] = useState(85);
  const [guests, setGuests] = useState(120);
  const [service, setService] = useState(20);
  const [tax, setTax] = useState(8);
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
      fields={
        <>
          <Field label="Venue rental fee" prefix="$" value={fee} onChange={setFee} step={100} />
          <Field label="Catering per guest" prefix="$" value={perGuest} onChange={setPerGuest} />
          <Field label="Guests" value={guests} onChange={setGuests} />
          <Field label="Service charge" suffix="%" value={service} onChange={setService} />
          <Field label="Tax" suffix="%" value={tax} onChange={setTax} step={0.5} />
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

export function SavingsCalculator() {
  const [goal, setGoal] = useState(30000);
  const [saved, setSaved] = useState(5000);
  const [months, setMonths] = useState(14);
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
      fields={
        <>
          <Field label="Wedding budget goal" prefix="$" value={goal} onChange={setGoal} step={500} />
          <Field label="Already saved" prefix="$" value={saved} onChange={setSaved} step={500} />
          <Field label="Months until wedding" value={months} onChange={setMonths} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="Save per month" value={formatUsd(r.perMonth)} />
          <Parts
            parts={[
              { label: "Already saved", amount: saved || 0, tone: "two" },
              { label: "Still to save", amount: r.remaining, tone: "one" },
            ]}
          />
          <Row label="Per week" value={formatUsd(r.perWeek)} />
          {r.remaining === 0 && <Note>You have saved the whole budget.</Note>}
        </>
      ) : (
        <Note>Enter valid numbers to build the plan.</Note>
      )}
    </CalculatorLayout>
  );
}
