import type { Metadata } from "next";
import { Archivo, Fraunces } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "WeddingMath — Wedding Budget Calculators",
    template: "%s | WeddingMath",
  },
  description:
    "Free wedding budget calculators: budget breakdown, true venue cost with service and tax, and a savings plan. Plus the Wedding Budget Toolkit.",
  openGraph: {
    title: "WeddingMath — Wedding Budget Calculators",
    description:
      "Know your true venue total, per-guest cost, and monthly savings target before you sign another contract.",
    type: "website",
  },
};

const NAV = [
  { href: "/calculators", label: "Calculators" },
  { href: "/calculators/venue-cost", label: "Venue Cost" },
  { href: "/toolkit", label: "Toolkit" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${fraunces.variable}`}>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <header className="border-b border-slate-200">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
              Wedding<span className="text-rose-600">Math</span>
            </Link>
            <nav className="flex items-center gap-6 text-sm font-medium">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-slate-600 hover:text-slate-950"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/toolkit"
                className="bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
              >
                Get the Toolkit
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
            <p>
              <span className="font-display text-base font-semibold text-slate-900">
                WeddingMath
              </span>{" "}
              — run the numbers before you book.
            </p>
            <nav className="flex gap-5">
              <Link href="/calculators" className="hover:text-slate-950">
                Calculators
              </Link>
              <Link href="/toolkit" className="hover:text-slate-950">
                Toolkit
              </Link>
              <Link href="/calculators/venue-cost" className="hover:text-slate-950">
                Venue Cost
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
