import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "VoteJaano | Know Your Vote. Own Your Democracy.",
  description: "A non-partisan civic literacy platform to demystify voting in India. Practice the EVM, find your booth, and ask our AI assistant Chunav Mitra anything about elections.",
  keywords: "India voting, EVM simulator, voter education, VVPAT, booth locator, election literacy, Chunav Mitra",
  openGraph: {
    title: "VoteJaano | Know Your Vote. Own Your Democracy.",
    description: "Demystify the Indian voting process in minutes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        {children}
      </body>
    </html>
  );
}
