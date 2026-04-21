import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Member Health Dashboard | Tsunami Express",
  description: "Member health, churn risk, revenue forecast, and LTV tracking",
};

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/churn-risk", label: "Churn Risk" },
  { href: "/revenue-forecast", label: "Revenue Forecast" },
  { href: "/non-paying", label: "Non-Paying" },
  { href: "/ltv-forecast", label: "New Member LTV" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col" style={{ fontFamily: "var(--font-body)" }}>
        {/* Nav */}
        <nav
          className="flex items-center gap-6 px-6 py-3 text-white text-sm"
          style={{ background: "var(--color-navy)", fontFamily: "var(--font-heading)" }}
        >
          <Link href="/" className="font-bold text-lg tracking-tight mr-4" style={{ color: "var(--color-yellow)" }}>
            TSUNAMI EXPRESS
          </Link>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:opacity-80 transition-opacity"
              style={{ color: "var(--color-blue-light)" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Content */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {children}
        </main>

        {/* Footer */}
        <footer
          className="text-center py-3 text-xs"
          style={{ background: "var(--color-navy)", color: "var(--color-blue-light)" }}
        >
          Tsunami Express Member Health Dashboard &middot; Data from Snowflake &middot; Updated live
        </footer>
      </body>
    </html>
  );
}
