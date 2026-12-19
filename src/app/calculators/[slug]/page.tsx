import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BudgetCalculator,
  VenueCalculator,
  SavingsCalculator,
} from "@/components/Calculators";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";

interface CalcDef {
  title: string;
  description: string;
  intro: string;
  how: string[];
  Component: () => React.JSX.Element;
}

const CALCS: Record<string, CalcDef> = {
  "budget-breakdown": {
    title: "Wedding Budget Breakdown Calculator",
    description:
      "Split a wedding budget into realistic categories and see the cost per guest. Free and instant.",
    intro:
      "Budgets fail category by category, not all at once. This split follows what couples actually spend, so you can spot the bucket that needs trimming before quotes arrive.",
    how: [
      "Venue and catering take the largest share — usually close to half the day.",
      "A real buffer line is non-negotiable; surprises are a category, not an accident.",
      "Per-guest cost is the fastest sanity check against venues you are touring.",
    ],
    Component: BudgetCalculator,
  },
  "venue-cost": {
    title: "True Venue Cost Calculator",
    description:
      "Calculate the real cost of a wedding venue: rental, catering, service charge, and tax included.",
    intro:
      "The brochure price is never the venue price. Service charges of 18-22% and tax apply on top, and they apply to the catering too. This is the number to compare venues with.",
    how: [
      "Catering scales with the guest list; the rental fee does not.",
      "Service charge is calculated on rental plus catering.",
      "Tax then applies to that subtotal in most jurisdictions — check yours.",
    ],
    Component: VenueCalculator,
  },
  "savings-plan": {
    title: "Wedding Savings Plan Calculator",
    description:
      "How much to save per month to fund a wedding budget by the date, based on what you have already saved.",
    intro:
      "A goal without a monthly number is a wish. Enter the budget, what is saved, and the months left — the plan is the division.",
    how: [
      "Remaining is the goal minus what you have already saved.",
      "Divide by the months left for the monthly target.",
      "Shorten the timeline or trim the budget if the number is not livable.",
    ],
    Component: SavingsCalculator,
  },
};

export function generateStaticParams() {
  return Object.keys(CALCS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calc = CALCS[slug];
  if (!calc) return {};
  return { title: calc.title, description: calc.description };
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const calc = CALCS[slug];
  if (!calc) notFound();
  const { Component } = calc;
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link href="/calculators" className="text-sm font-medium text-rose-700 hover:text-rose-600">
        ← All calculators
      </Link>
      <h1 className="font-display mt-3 text-4xl font-semibold">{calc.title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-600">{calc.intro}</p>
      <div className="mt-8 border border-slate-200 p-6">
        <Component />
      </div>
      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold">How it works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">
          {calc.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      {signupsOpen() && (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="font-display text-2xl font-semibold">One budget tip a week, free</h2>
          <div className="mt-4">
            <SubscribeForm source={`calc-${slug}`} />
          </div>
        </section>
      )}
    </div>
  );
}
