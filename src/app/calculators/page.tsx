import { CalculatorList } from "@/components/CalculatorList";

export const metadata = {
  title: "All Calculators",
  description:
    "Every free WeddingMath calculator: budget breakdown, true venue cost, and savings plan.",
};

export default function CalculatorsIndex() {
  return (
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-8 pb-12 md:pt-14">
          <h1 className="text-[min(3rem,12.3vw)] md:text-6xl">Calculators</h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">Three numbers decide whether the wedding stays on budget. Run yours.</p>
        </div>
      </div>
      <div className="wrap py-10">
        <CalculatorList />
      </div>
    </>
  );
}
