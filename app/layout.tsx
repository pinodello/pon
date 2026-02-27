import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coaching Reservation MVP",
  description: "Minimal reservation system built with Next.js + Supabase",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
