import { Suspense } from "react";
import Link from "next/link";
import { findPaidDownloadUrl } from "@/lib/toolkit-order";
import { TOOLKIT } from "@/lib/toolkit";

export const metadata = {
  title: "Toolkit Order",
  robots: { index: false },
};

type SearchParams = Promise<{ session_id?: string | string[] }>;

export default function ToolkitSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 text-center">
      <Suspense fallback={<p role="status">Checking your order…</p>}>
        <OrderStatus searchParams={searchParams} />
      </Suspense>
      <Link
        href="/calculators"
        className="mt-8 inline-block bg-slate-900 px-6 py-3 font-medium text-white hover:bg-slate-700"
      >
        Run your numbers
      </Link>
    </div>
  );
}

async function OrderStatus({ searchParams }: { searchParams: SearchParams }) {
  const downloadUrl = await findPaidDownloadUrl((await searchParams).session_id);
  if (!downloadUrl) {
    return (
      <>
        <h1 className="font-display text-4xl font-semibold">
          We could not confirm a paid order.
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          If you just paid, reload this page in a minute. Some payment methods
          take longer to clear; the download link is emailed once they do.
        </p>
      </>
    );
  }
  return (
    <>
      <p aria-hidden className="font-display text-5xl text-rose-600">✓</p>
      <h1 className="font-display mt-4 text-4xl font-semibold">Thank you.</h1>
      <p className="mt-3 text-lg text-slate-600">
        Your {TOOLKIT.name} is ready. We also email this link to the address you
        gave at checkout.
      </p>
      <a
        href={downloadUrl}
        className="mt-6 inline-block bg-rose-700 px-6 py-3 font-semibold text-white hover:bg-rose-600"
      >
        Download the Toolkit
      </a>
    </>
  );
}
