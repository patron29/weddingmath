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
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-8 pb-12 md:pt-14 md:pb-16">
          <h1 className="max-w-3xl text-[min(3rem,12.3vw)] md:text-7xl">The Wedding Budget Toolkit</h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            The calculators give you the numbers. The Toolkit is the working files that keep those numbers true for the next twelve months.
          </p>
        </div>
      </div>

      <ul className="wrap py-10 md:py-14">
        {INCLUDED.map((item) => (
          <li key={item.title} className="border-b border-line py-5 md:grid md:grid-cols-[2fr_3fr] md:gap-8">
            <h2 className="font-sans text-xl leading-snug">{item.title}</h2>
            <p className="text-muted">{item.body}</p>
          </li>
        ))}
      </ul>

      <div className="bg-ink text-white">
        <div className="wrap py-14 md:py-20">
          {onSale ? (
            <>
              <p className="font-display text-5xl">$29, once.</p>
              <p className="mt-4 mb-7 max-w-xl">
                No subscription. Download the pack and keep it forever. The
                download link is shown and emailed to you after checkout.
              </p>
              <CheckoutButton />
            </>
          ) : (
            <>
              <p className="font-display text-5xl">Not on sale yet.</p>
              <p className="mt-4 max-w-xl">
                The list above is what the pack is planned to contain. Nothing can
                be bought today.
              </p>
              {signupsOpen() && (
                <>
                  <p className="mt-8 mb-3">Join the list to hear when it opens:</p>
                  <SubscribeForm source="toolkit" />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
