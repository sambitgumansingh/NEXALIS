"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCw } from "lucide-react";
import CompanionPets from "@/components/companionpets";
import { STATS, power } from "@/lib/teams";
import { onImgError } from "@/lib/img";
import { useCollection, useSession } from "@/lib/cards";

export default function CharacterDossierView({ hero }: { hero: any }) {
  const [flipped, setFlipped] = useState(false);
  const best = [...STATS].sort((a, b) => hero[b] - hero[a])[0];
  const face = "absolute inset-0 rounded-3xl overflow-hidden border-2 bg-slate-950 [backface-visibility:hidden]";

  const owned = useCollection();
  const copies = owned?.[hero.id];
  const { ready, loggedIn } = useSession();

  if (!ready || !owned || !copies) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 text-center text-white p-6 pb-32">
        <img src={hero.image_url} alt={hero.name} onError={onImgError} className="w-48 h-64 object-cover object-top rounded-2xl grayscale" />
        <h1 className="text-3xl font-black uppercase">{hero.name}</h1>
        <p>{!ready || !owned ? "Checking your collection..." : "This card is not unlocked."}</p>
        {ready && owned && (
          <Link href={loggedIn ? "/quest" : "/auth"} className="px-6 py-3 rounded-full bg-red-600 text-sm font-bold uppercase">
            {loggedIn ? "Win it in Quests" : "Log in"}
          </Link>
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#030712] text-white px-4 sm:px-8 py-8 pb-32">
      <div className="max-w-6xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to characters
        </Link>

        <div className="grid lg:grid-cols-2 gap-8 mt-6 items-start">
          <div onClick={() => setFlipped(!flipped)} className="h-[560px] cursor-pointer [perspective:1200px]">
            <div className={`relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
              <div className={`${face} border-red-600`}>
                <img src={hero.image_url} alt={hero.name} onError={onImgError} className="w-full h-full object-cover object-top" />
                <span className="absolute bottom-4 right-4 flex items-center gap-1 text-xs bg-black/80 px-3 py-1.5 rounded-full">
                  <RotateCw className="w-3 h-3" /> Flip card
                </span>
              </div>
              <div className={`${face} border-amber-400 [transform:rotateY(180deg)] p-6 flex flex-col justify-center gap-4`}>
                <img src={hero.image_url} alt="" onError={onImgError} className="absolute inset-0 w-full h-full object-cover opacity-15" />
                <p className="relative text-6xl font-black text-amber-400">{power(hero)}%</p>
                <p className="relative text-sm capitalize">Strongest stat: {best.replace("_", " ")} ({hero[best]} / 7)</p>
                <p className="relative text-sm text-slate-300">{hero.bio}</p>
              </div>
            </div>
          </div>

          <div>
            <h1 className="text-5xl font-black uppercase">{hero.name}</h1>
            <p className="text-amber-400 mt-1">{hero.alias}</p>
            <p className="text-sm text-slate-400 mt-1">{hero.category}, {hero.species}</p>
            <h2 className="text-xl font-bold mt-8 mb-4">Power grid (site rating, 1 to 7)</h2>
            <div className="space-y-3">
              {STATS.map((s) => (
                <div key={s}>
                  <div className="flex justify-between text-sm capitalize"><span>{s.replace("_", " ")}</span><span>{hero[s]} / 7</span></div>
                  <div className="h-2.5 bg-slate-800 rounded-full mt-1">
                    <div className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400" style={{ width: `${(hero[s] / 7) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <Link href="/battle" className="inline-block mt-8 px-6 py-3 rounded-full bg-red-600 text-sm font-bold uppercase">Go to battle arena</Link>
          </div>
        </div>
      </div>
      <CompanionPets />
    </main>
  );
}
