import type { Metadata } from "next";
import { Geist } from "next/font/google";

import { AppProviders } from "@/components/AppProviders";

import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Self Checkout Hub",
  description: "A self checkout workflow with shopper, guard, and admin flows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
