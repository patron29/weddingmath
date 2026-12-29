import Link from "next/link";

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
  {
    href: "/calculators/quote-comparison",
    title: "Quote Comparison",
    body: "Your real quotes next to typical amounts, and whether it all still fits.",
  },
];

/** Links to the calculators, without the one that is already open. */
export function CalculatorList({ except }: { except?: string }) {
  return (
    <ul className="border-t border-line">
      {CALCS.filter((c) => c.href !== except).map((c) => (
        <li key={c.href} className="border-b border-line">
          <Link href={c.href} className="group block py-5 md:grid md:grid-cols-[2fr_3fr] md:items-baseline md:gap-8 md:py-6">
            <span className="font-display block text-2xl underline-offset-4 group-hover:underline">{c.title}</span>
            <span className="block text-muted">{c.body}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
