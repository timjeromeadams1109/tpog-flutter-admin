import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TPOG Flutter Admin",
  description: "Admin panel for TPOG Flutter mockup app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
