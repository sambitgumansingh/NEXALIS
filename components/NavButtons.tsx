"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavButtons() {
  const onHome = usePathname() === "/";
  const base = "px-3 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold uppercase shadow-lg";

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2 whitespace-nowrap">
      {onHome ? (
        <>
          <Link href="/battle" className={`${base} bg-red-600 text-white`}>Battle</Link>
          <Link href="/multiverse" className={`${base} bg-amber-500 text-black`}>Multiverse</Link>
        </>
      ) : (
        <Link href="/" className={`${base} bg-white text-black`}>Home</Link>
      )}
    </nav>
  );
}
