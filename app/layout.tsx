import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moneybox Products",
  description: "A categorized catalog of Moneybox products."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

