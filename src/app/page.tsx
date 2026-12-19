import Link from "next/link";
import { BudgetCalculator } from "@/components/Calculators";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export const metadata = {
  title: "WeddingMath — Wedding Budget Calculators",
  description:
    "Free wedding budget calculators: budget breakdown, true venue cost with service and tax, and a savings plan that gets you there. Plain numbers, no spreadsheets required.",
};

const CALCS = [
  {
    href: "/calculators/budget-breakdown",
    title: "Budget Breakdown",
    body: "Split any total budget into realistic categories, per guest included.",
  },
  {
    href: "/calculators/venue-cost",
    title: "True Venue Cost",
    body: "Rental plus catering plus the service charge and tax nobody quotes you.",
  },
  {
    href: "/calculators/savings-plan",
    title: "Savings Plan",
    body: "The exact monthly amount that funds the wedding by the date.",
  },
];

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <div>
      <section className="border-b border-rose-100 bg-rose-950 text-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h1 className="font-display max-w-3xl text-5xl leading-[1.05] font-semibold">
            A wedding budget you can <span className="text-rose-300">actually</span> follow.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-rose-100/80">
            Average budgets hide the fees that blow them up. WeddingMath shows the
            true venue total, the per-guest cost, and the monthly savings that
            get you there.
          </p>
          {signupsOpen() && (
            <div className="mt-8">
              <SubscribeForm source="hero" />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-semibold">Start with the breakdown</h2>
          <Link href="/calculators" className="text-sm font-medium text-rose-700 hover:text-rose-600">
            All calculators →
          </Link>
        </div>
        <div className="mt-8 border border-slate-200 p-6">
          <BudgetCalculator />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display text-3xl font-semibold">Three numbers, zero surprises</h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {CALCS.map((c, i) => (
              <Link key={c.href} href={c.href} className="group flex items-baseline gap-6 py-5">
                <span className="font-display text-lg text-rose-700">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">
                  <span className="block text-lg font-semibold group-hover:underline">{c.title}</span>
                  <span className="block text-slate-600">{c.body}</span>
                </span>
                <span aria-hidden className="text-slate-400 group-hover:text-slate-900">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-rose-950 text-white">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display max-w-2xl text-3xl font-semibold">
            The Wedding Budget Toolkit: every worksheet, one pack.
          </h2>
          <p className="mt-3 max-w-2xl text-rose-100/80">
            Budget tracker, venue comparison sheet, vendor payment schedule,
            guest-list cost model, and a day-of timeline.{" "}
            {onSale ? "One payment, yours forever." : "Not on sale yet."}
          </p>
          <Link
            href="/toolkit"
            className="mt-6 inline-block bg-rose-600 px-6 py-3 font-semibold text-white hover:bg-rose-500"
          >
            {onSale ? "See the Toolkit — $29" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </div>
  );
}
