import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BudgetCalculator,
  VenueCalculator,
  SavingsCalculator,
  QuoteCalculator,
} from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";

interface CalcDef {
  title: string;
  description: string;
  intro: string;
  how: string[];
  Component: (props: { intro?: React.ReactNode }) => React.JSX.Element;
}

const CALCS: Record<string, CalcDef> = {
  "budget-breakdown": {
    title: "Wedding Budget Breakdown Calculator",
    description:
      "Split a wedding budget into realistic categories and see the cost per guest. Free and instant.",
    intro:
      "This split follows what couples actually spend, so you can spot the category that needs trimming before quotes arrive.",
    how: [
      "Venue and catering take the largest share, usually close to half of the budget.",
      "Always keep a buffer line for surprises.",
      "Per-guest cost is the fastest sanity check against venues you are touring.",
    ],
    Component: BudgetCalculator,
  },
  "venue-cost": {
    title: "True Venue Cost Calculator",
    description:
      "Calculate the real cost of a wedding venue: rental, catering, service charge, and tax included.",
    intro:
      "The brochure price is not the full venue price. Service charges of 18-22% and tax apply on top, and they apply to the catering too. This is the number to compare venues with.",
    how: [
      "Catering scales with the guest list; the rental fee does not.",
      "Service charge is calculated on rental plus catering.",
      "Tax then applies to that subtotal in most jurisdictions, so check yours.",
    ],
    Component: VenueCalculator,
  },
  "savings-plan": {
    title: "Wedding Savings Plan Calculator",
    description:
      "How much to save per month to fund a wedding budget by the date, based on what you have already saved.",
    intro:
      "Enter the budget, what you have saved, and the months left to see how much to save each month.",
    how: [
      "Remaining is the goal minus what you have already saved.",
      "Divide by the months left for the monthly target.",
      "Shorten the timeline or trim the budget if the number is not livable.",
    ],
    Component: SavingsCalculator,
  },
  "quote-comparison": {
    title: "Wedding Quote Comparison",
    description:
      "Compare your real wedding quotes with a typical budget split and see whether the whole day still fits. Free and instant.",
    intro:
      "Enter quotes as they arrive. The total uses your real prices where you have them and typical amounts for the rest, so you can see early whether the day still fits the budget.",
    how: [
      "Each category starts at its typical share of your budget.",
      "A quote replaces the typical amount in the total.",
      "The buffer stays set aside for surprises. Copy the link to keep your quotes or send them to your partner.",
    ],
    Component: QuoteCalculator,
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
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-3 pb-12 md:pb-16">
          <Link href="/calculators" className="link inline-flex min-h-11 items-center">
            All calculators
          </Link>
          <Component
            intro={
              <>
                <h1 className="mt-2 text-4xl lg:text-5xl">{calc.title}</h1>
                <p className="mt-4 mb-8 text-lg">{calc.intro}</p>
              </>
            }
          />
        </div>
      </div>
      <div className="wrap grid gap-14 py-14 md:gap-20 md:py-20">
        <section className="max-w-3xl">
          <h2 className="text-3xl">How it works</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6">
            {calc.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        {signupsOpen() && (
          <section>
            <h2 className="text-3xl">One budget tip a week, free</h2>
            <div className="mt-5">
              <SubscribeForm source={`calc-${slug}`} />
            </div>
          </section>
        )}
        <section>
          <h2 className="mb-6 text-3xl">More calculators</h2>
          <CalculatorList except={`/calculators/${slug}`} />
        </section>
      </div>
    </>
  );
}
