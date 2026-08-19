import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ayam Nekat",
  description: "Game seberang jalan multiplier — PixiJS, Next.js, Tailwind.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
