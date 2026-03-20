import type { Metadata } from "next";
import { DM_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/Toast";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "PriceMap — See your price everywhere",
  description:
    "Enter your product price, get tax-correct pricing for 40+ countries with an embeddable widget — in seconds.",
  keywords: [
    "pricing",
    "international pricing",
    "VAT calculator",
    "multi-currency pricing",
    "SaaS pricing",
    "embeddable widget",
    "exchange rates",
    "tax-inclusive pricing",
  ],
  openGraph: {
    title: "PriceMap — See your price everywhere",
    description:
      "Enter your product price, get tax-correct pricing for 40+ countries with an embeddable widget — in seconds.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PriceMap — See your price everywhere",
    description:
      "Enter your product price, get tax-correct pricing for 40+ countries with an embeddable widget — in seconds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body text-text-primary">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
