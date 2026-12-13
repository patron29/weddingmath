import { CheckoutButton } from "@/components/CheckoutButton";
import { SubscribeForm } from "@/components/SubscribeForm";

export const metadata = {
  title: "Wedding Budget Toolkit",
  description:
    "Budget tracker, venue comparison sheet, vendor payment schedule, guest-list cost model, and day-of timeline. One payment, $29.",
};

const INCLUDED = [
  { title: "Budget tracker", body: "Every category pre-built with the allocation percentages, actuals column, and over/under flags." },
  { title: "Venue comparison sheet", body: "Side-by-side true totals with service and tax, so brochure prices stop misleading you." },
  { title: "Vendor payment schedule", body: "Deposits, milestones, and final balances on one timeline tied to your date." },
  { title: "Guest-list cost model", body: "See exactly what each table of ten costs across catering, rentals, and stationery." },
  { title: "Day-of timeline", body: "The run sheet vendors and the wedding party actually follow, hour by hour." },
];

export default function ToolkitPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display max-w-3xl text-4xl font-semibold">The Wedding Budget Toolkit</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        The calculators give you the numbers. The Toolkit is the working files
        that keep those numbers true for the next twelve months.
      </p>
      <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
        {INCLUDED.map((item, i) => (
          <div key={item.title} className="flex items-baseline gap-6 py-5">
            <span className="font-display text-lg text-rose-600">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="text-slate-600">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 bg-rose-950 p-8 text-white">
        <p className="font-display text-3xl font-semibold">$29, once.</p>
        <p className="mt-2 max-w-xl text-rose-100/80">
          No subscription. Download the pack, keep it forever, get every future
          update free. Delivered by email right after checkout.
        </p>
        <div className="mt-6">
          <CheckoutButton />
        </div>
        <p className="mt-4 text-sm text-rose-100/60">
          Checkout opens at launch. Join the list and you will get it first:
        </p>
        <div className="mt-3">
          <SubscribeForm source="toolkit" />
        </div>
      </div>
    </div>
  );
}
