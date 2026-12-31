import type { Metadata } from "next";
import { Inter } from "next/font/google";
import NavButtons from "@/components/NavButtons";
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
        <NavButtons />
      </body>
    </html>
  );
}
