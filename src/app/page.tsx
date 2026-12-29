import Link from "next/link";
import { BudgetCalculator } from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export const metadata = {
  title: "WeddingMath: Wedding Budget Calculators",
  description:
    "Free wedding budget calculators: budget breakdown, true venue cost with service and tax, and a monthly savings plan. No spreadsheets required.",
};

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <>
      <section className="bg-field text-on-field">
        <div className="wrap pt-6 pb-12 md:pt-10 md:pb-16">
          <BudgetCalculator
            intro={
              <>
                <h1 className="text-[min(3rem,12.3vw)] lg:text-6xl">A wedding budget you can actually follow.</h1>
                <p className="mt-4 mb-8 text-lg">
                WeddingMath shows the true venue total with fees, the per-guest cost, and how much to save
                each month.
                </p>
              </>
            }
          />
          {signupsOpen() && (
            <div className="mt-10">
              <SubscribeForm source="hero" />
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-14 md:py-20">
        <h2 className="mb-6 text-4xl">Four numbers for your budget</h2>
        <CalculatorList />
      </section>

      <section className="bg-soft">
        <div className="wrap py-14 md:py-20">
          <h2 className="max-w-3xl text-4xl">The Wedding Budget Toolkit: every worksheet, one pack.</h2>
          <p className="mt-4 max-w-2xl">
            Budget tracker, venue comparison sheet, vendor payment schedule, guest-list cost model, and a day-of timeline.{" "}
            {onSale ? "One payment, yours forever." : "Not on sale yet."}
          </p>
          <Link href="/toolkit" className="btn mt-7">
            {onSale ? "See the Toolkit ($29)" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </>
  );
}
