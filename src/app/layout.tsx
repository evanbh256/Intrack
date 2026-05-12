import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "InTrack — Internship Pipeline Tracker",
  description: "Automated nudge engine for internship applications. Never get ghosted again.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={outfit.className}>
        <div className="app-container">
          {children}
        </div>
      </body>
    </html>
  );
}
