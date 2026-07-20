import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flowcast — Team Ops Board",
  description: "A lightweight operations tracker for small teams.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
