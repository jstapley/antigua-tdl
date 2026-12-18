import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Antigua & Barbuda — Temporary Driver's Licence",
  description: "Apply for a Temporary Driver's Licence online. Valid for 90 days. US$30. Instant PDF delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {children}
      </body>
    </html>
  );
}
