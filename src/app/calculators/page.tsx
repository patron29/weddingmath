import Link from "next/link";

export const metadata = {
  title: "All Calculators",
  description:
    "Every free WeddingMath calculator: budget breakdown, true venue cost, and savings plan.",
};

const CALCS = [
  { href: "/calculators/budget-breakdown", title: "Budget Breakdown", body: "Split any total budget into realistic categories, per guest included." },
  { href: "/calculators/venue-cost", title: "True Venue Cost", body: "Rental plus catering plus the service charge and tax nobody quotes you." },
  { href: "/calculators/savings-plan", title: "Savings Plan", body: "The exact monthly amount that funds the wedding by the date." },
];

export default function CalculatorsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display text-4xl font-semibold">Calculators</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Three numbers decide whether the wedding stays on budget. Run yours.
      </p>
      <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
        {CALCS.map((c, i) => (
          <Link key={c.href} href={c.href} className="group flex items-baseline gap-6 py-5">
            <span className="font-display text-lg text-rose-600">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1">
              <span className="block text-lg font-semibold group-hover:underline">{c.title}</span>
              <span className="block text-slate-600">{c.body}</span>
            </span>
            <span aria-hidden className="text-slate-400 group-hover:text-slate-900">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
