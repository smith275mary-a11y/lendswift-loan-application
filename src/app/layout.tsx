import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "EquityPulse | Market Screener",
  description: "A simulated real-time equity screening engineering demo."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
