import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NEXALIS",
  description: "Advanced TVA Multiverse Intelligence & Character Dossiers",
  icons: {
    icon: "/arc-reactor.png",
    shortcut: "/arc-reactor.png",
    apple: "/arc-reactor.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/arc-reactor.png" type="image/png" />
      </head>
      <body className={`${inter.className} bg-[#030712] text-white antialiased`}>
        {children}
        {/* Floating Battle button, sits between the two companions */}
        <Link
          href="/battle"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 px-6 py-3 rounded-full bg-gradient-to-r from-red-600 to-amber-600 text-sm font-bold uppercase shadow-lg hover:opacity-90"
        >
          Battle arena
        </Link>
      </body>
    </html>
  );
}