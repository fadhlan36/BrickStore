import type { Metadata } from "next";
import { Kanit, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Font Kanit untuk kesan Playful & Bold khas Lego
const kanit = Kanit({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-kanit", // Kita buatkan variabel CSS agar bisa dipakai di Tailwind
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
      // Kita masukkan variabel font ke sini
      className={`${geistSans.variable} ${geistMono.variable} ${kanit.variable} h-full antialiased`}
    >
      <body
        className={`${kanit.className} min-h-full flex flex-col bg-[#F2F2F2]`}
      >
        {children}
      </body>
    </html>
  );
}
