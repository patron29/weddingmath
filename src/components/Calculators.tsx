"use client";

import { useId, useMemo, useState } from "react";
import {
  allocateBudget,
  costPerGuest,
  venueQuote,
  savingsPlan,
  formatUsd,
} from "@/lib/calc";

export function Field({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}) {
  // Next keeps recently visited pages in the DOM, so label-based ids would repeat.
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {label}
      </label>
      <div className="mt-1 flex items-center border border-slate-300 bg-white px-3 focus-within:border-slate-900">
        {prefix && <span className="pr-1 text-slate-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="w-full py-2.5 text-base font-medium outline-none"
        />
        {suffix && <span className="pl-1 text-slate-400">{suffix}</span>}
      </div>
    </div>
  );
}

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
    <div>
      <div className="grid max-w-xl grid-cols-2 gap-4">
        <Field label="Total budget" prefix="$" value={budget} onChange={setBudget} step={500} />
        <Field label="Guests" value={guests} onChange={setGuests} />
      </div>
      <p className="mt-4 text-sm text-slate-600">
        That is <strong className="text-slate-950">{formatUsd(perGuest)}</strong> per guest.
        A typical split looks like this — compare your real quotes with it:
      </p>
      <div className="mt-4 divide-y divide-slate-100 border-y border-slate-200">
        {lines.map((l) => (
          <div key={l.key} className="flex items-baseline justify-between py-2.5">
            <span className="text-slate-600">
              {l.label} <span className="text-slate-600">({l.pct}%)</span>
            </span>
            <span className="font-semibold">{formatUsd(l.amount)}</span>
          </div>
        ))}
      </div>
    </div>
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
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Venue rental fee" prefix="$" value={fee} onChange={setFee} step={100} />
        <Field label="Catering / guest" prefix="$" value={perGuest} onChange={setPerGuest} />
        <Field label="Guests" value={guests} onChange={setGuests} />
        <Field label="Service charge" suffix="%" value={service} onChange={setService} />
        <Field label="Tax" suffix="%" value={tax} onChange={setTax} step={0.5} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <div className="flex items-baseline justify-between border-b border-slate-100 py-2">
              <span className="text-sm text-slate-500">True venue total</span>
              <span className="font-display text-2xl font-semibold">{formatUsd(r.total)}</span>
            </div>
            <div className="flex items-baseline justify-between py-2 text-sm">
              <span className="text-slate-500">Per guest</span>
              <span className="font-semibold">{formatUsd(r.perGuest)}</span>
            </div>
            <div className="flex items-baseline justify-between py-2 text-sm">
              <span className="text-slate-500">Service + tax add</span>
              <span className="font-semibold">{formatUsd(r.service + r.tax)}</span>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to price the venue.</p>
        )}
      </div>
    </div>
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
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Wedding budget goal" prefix="$" value={goal} onChange={setGoal} step={500} />
        <Field label="Already saved" prefix="$" value={saved} onChange={setSaved} step={500} />
        <Field label="Months until wedding" value={months} onChange={setMonths} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <div className="flex items-baseline justify-between border-b border-slate-100 py-2">
              <span className="text-sm text-slate-500">Save per month</span>
              <span className="font-display text-2xl font-semibold">{formatUsd(r.perMonth)}</span>
            </div>
            <div className="flex items-baseline justify-between py-2 text-sm">
              <span className="text-slate-500">Per week</span>
              <span className="font-semibold">{formatUsd(r.perWeek)}</span>
            </div>
            <div className="flex items-baseline justify-between py-2 text-sm">
              <span className="text-slate-500">Still to save</span>
              <span className="font-semibold">{formatUsd(r.remaining)}</span>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to build the plan.</p>
        )}
      </div>
    </div>
  );
}
