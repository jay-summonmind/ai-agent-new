import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoltEdge AI Support",
  description: "AI-powered EV charger support agent with avatar, chat, warranty, and service workflows."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
