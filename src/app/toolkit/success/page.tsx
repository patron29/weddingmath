import Link from "next/link";

export const metadata = { title: "Toolkit — Order Confirmed" };

export default function ToolkitSuccessPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 text-center">
      <p className="font-display text-5xl text-rose-600">✓</p>
      <h1 className="font-display mt-4 text-4xl font-semibold">You&apos;re in.</h1>
      <p className="mt-3 text-lg text-slate-600">
        Your Wedding Budget Toolkit is on its way to your inbox. Check spam if it
        is not there in a few minutes.
      </p>
      <Link
        href="/calculators"
        className="mt-8 inline-block bg-slate-900 px-6 py-3 font-medium text-white hover:bg-slate-700"
      >
        Run your numbers
      </Link>
    </div>
  );
}
