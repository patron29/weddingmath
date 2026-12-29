import type { Metadata } from "next";
import { Figtree, Gloock } from "next/font/google";
import Link from "next/link";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

const heading = Gloock({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // "./" resolves to each page's own path.
  alternates: { canonical: "./" },
  title: {
    default: "WeddingMath: Wedding Budget Calculators",
    template: "%s | WeddingMath",
  },
  description:
    "Free wedding budget calculators: budget breakdown, true venue cost with service and tax, and a savings plan. Plus the Wedding Budget Toolkit.",
  openGraph: {
    title: "WeddingMath: Wedding Budget Calculators",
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
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="flex min-h-dvh flex-col bg-white text-ink antialiased">
        <header className="bg-field text-on-field">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-2">
            <Link href="/" className="font-display flex min-h-11 items-center text-[1.375rem] sm:text-2xl">
              WeddingMath
            </Link>
            <nav aria-label="Main" className="flex gap-x-4 text-base sm:gap-x-7 sm:text-[1.0625rem]">
              <NavLinks />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8">
            <p>WeddingMath: run the numbers before you book.</p>
            <nav aria-label="Footer" className="flex gap-x-4 text-base sm:gap-x-7 sm:text-[1.0625rem]">
              <NavLinks />
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

function NavLinks() {
  return NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      className="flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
    >
      {item.label}
    </Link>
  ));
}
