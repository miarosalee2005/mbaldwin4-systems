import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LifeSync Planner",
  description:
    "Calendar-first weekly planner combining Work & Home events, to-dos, reminders, and notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
