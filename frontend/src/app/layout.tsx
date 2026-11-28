import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://anshitabhardwaj.vercel.app"),
  title: "Anshita Bhardwaj | AI engineer",
  description: "I design and ship AI systems with retrieval, evaluation and a human in the loop: an agentic workforce platform, real-time fraud scoring and a causal-inference thesis. M.S. Data Science, ASU. New York.",
  openGraph: {
    type: "website",
    siteName: "Anshita Bhardwaj",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
