"use client";

import { useId } from "react";
import { ShareNumbers } from "@/components/ShareNumbers";
import type { Share } from "@/components/use-numbers";
import { formatUsd } from "@/lib/calc";

/** The page's heading and the inputs beside the answer; the answer comes last on a phone. */
export function CalculatorLayout({
  intro,
  fields,
  share,
  children,
}: {
  intro?: React.ReactNode;
  fields: React.ReactNode;
  share: Share;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-7 md:grid-cols-2 md:items-start md:gap-12">
      <div className="min-w-0">
        {intro}
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">{fields}</div>
      </div>
      <div className="min-w-0 rounded-2xl bg-ink p-5 text-white sm:p-7 md:sticky md:top-6">
        {children}
        <ShareNumbers {...share} />
      </div>
    </div>
  );
}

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
    <div className="flex flex-col justify-end">
      <label htmlFor={id} className="leading-tight font-medium">
        {label}
      </label>
      <div className="mt-1.5 flex h-13 items-center rounded-lg bg-white px-3 text-lg text-ink outline-offset-3 focus-within:outline-3">
        {prefix && <span className="pr-1 text-muted">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="h-full w-full min-w-0 font-semibold outline-none!"
        />
        {suffix && <span className="pl-1 text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

export function Answer({ label, value }: { label: string; value: string }) {
  return (
    <output className="@container block">
      <span className="block">{label}</span>
      {/* Long amounts shrink to stay on one line. */}
      <span
        className="font-display mt-1 block text-one"
        style={{ fontSize: `min(4.25rem, ${Math.round(140 / value.length)}cqi)` }}
      >
        {value}
      </span>
    </output>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-white/20 py-2.5">
      <span>{label}</span>
      <span className="max-w-2/3 shrink-0 font-semibold wrap-break-word tabular-nums">{value}</span>
    </div>
  );
}

/** Advice, or what to change when the numbers do not work. */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-base">{children}</p>;
}

const TONES = { one: "bg-one", two: "bg-two", three: "bg-three", four: "bg-four" };

export interface Part {
  label: string;
  amount: number;
  tone: keyof typeof TONES;
}

/** How one amount is made up: a bar, and the same parts written out. */
export function Parts({ parts }: { parts: Part[] }) {
  return (
    <div className="mt-6 mb-2">
      <div aria-hidden className="flex h-8 gap-0.5 overflow-hidden rounded-lg bg-white/15">
        {parts
          .filter((p) => p.amount > 0)
          .map((p) => (
            <span key={p.label} className={`min-w-1 basis-0 ${TONES[p.tone]}`} style={{ flexGrow: p.amount }} />
          ))}
      </div>
      <ul className="mt-3">
        {parts.map((p) => (
          <li key={p.label} className="flex items-baseline gap-2.5 py-1">
            <span aria-hidden className={`size-3 shrink-0 rounded-full ${TONES[p.tone]}`} />
            <span>{p.label}</span>
            <span className="ml-auto min-w-0 font-semibold wrap-anywhere tabular-nums">{formatUsd(p.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
