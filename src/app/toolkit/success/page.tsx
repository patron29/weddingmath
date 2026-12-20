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
    <div className="wrap py-14 md:py-20">
      <Suspense fallback={<p role="status">Checking your order…</p>}>
        <OrderStatus searchParams={searchParams} />
      </Suspense>
      <Link
        href="/calculators"
        className="link mt-8 inline-flex min-h-11 items-center font-medium"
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
        <h1 className="max-w-3xl text-5xl">
          We could not confirm a paid order.
        </h1>
        <p className="mt-4 max-w-2xl text-lg">
          If you just paid, reload this page in a minute. Some payment methods
          take longer to clear; the download link is emailed once they do.
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="max-w-3xl text-5xl">Thank you.</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Your {TOOLKIT.name} is ready. We also email this link to the address you
        gave at checkout.
      </p>
      <a
        href={downloadUrl}
        className="btn mt-7"
      >
        Download the Toolkit
      </a>
    </>
  );
}
