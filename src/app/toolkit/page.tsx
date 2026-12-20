import { CheckoutButton } from "@/components/CheckoutButton";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export function generateMetadata() {
  return {
    title: "Wedding Budget Toolkit",
    description:
      `Budget tracker, venue comparison sheet, vendor payment schedule, guest-list cost model, and day-of timeline. ${toolkitSales() ? "One payment, $29." : "Not on sale yet."}`,
  };
}

const INCLUDED = [
  { title: "Budget tracker", body: "Every category pre-built with the allocation percentages, actuals column, and over/under flags." },
  { title: "Venue comparison sheet", body: "Side-by-side true totals with service and tax, so brochure prices stop misleading you." },
  { title: "Vendor payment schedule", body: "Deposits, milestones, and final balances on one timeline tied to your date." },
  { title: "Guest-list cost model", body: "See exactly what each table of ten costs across catering, rentals, and stationery." },
  { title: "Day-of timeline", body: "The run sheet vendors and the wedding party actually follow, hour by hour." },
];

export default function ToolkitPage() {
  const onSale = toolkitSales() !== null;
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
            <span className="font-display text-lg text-rose-700">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="text-slate-600">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 bg-rose-950 p-8 text-white">
        {onSale ? (
          <>
            <p className="font-display text-3xl font-semibold">$29, once.</p>
            <p className="mt-2 max-w-xl text-rose-100/80">
              No subscription. Download the pack and keep it forever. The
              download link is shown and emailed to you after checkout.
            </p>
            <div className="mt-6">
              <CheckoutButton />
            </div>
          </>
        ) : (
          <>
            <p className="font-display text-3xl font-semibold">Not on sale yet.</p>
            <p className="mt-2 max-w-xl text-rose-100/80">
              The list above is what the pack is planned to contain. Nothing can
              be bought today.
            </p>
            {signupsOpen() && (
              <>
                <p className="mt-6 text-sm text-rose-100/80">
                  Join the list to hear when it opens:
                </p>
                <div className="mt-3">
                  <SubscribeForm source="toolkit" />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
