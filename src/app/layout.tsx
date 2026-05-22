import type { Metadata } from "next";
import { Kanit, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script"; // 1. Import ini

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const kanit = Kanit({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-kanit",
});

export const metadata: Metadata = {
  title: "BrickStore | The Ultimate Lego Collection",
  description:
    "Toko Lego terlengkap dengan koleksi universal dan update real-time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${kanit.variable} h-full antialiased`}
    >
      <body
        className={`${kanit.className} min-h-full flex flex-col bg-[#F2F2F2]`}
      >
        {children}

        {/* 2. Pindahkan script ke dalam body dan gunakan komponen Script */}
        <Script
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
