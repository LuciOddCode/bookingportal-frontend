import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "RoamLK",
  description: "Book curated stays with a modern, professional booking experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
    >
      <body className="antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
