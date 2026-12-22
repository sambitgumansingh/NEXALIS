"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATS, power } from "@/lib/teams";
import { onImgError } from "@/lib/img";

export default function FlipCard({ char }: { char: any }) {
  const router = useRouter();
  const [flipped, setFlipped] = useState(false);
  const face = "absolute inset-0 rounded-2xl overflow-hidden border bg-slate-950 [backface-visibility:hidden]";

  return (
    <div onClick={() => setFlipped(!flipped)} className="h-[420px] cursor-pointer [perspective:1000px]">
      <div className={`relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
        <div className={`${face} border-slate-800 ${flipped ? "pointer-events-none" : ""}`}>
          <img src={char.image_url} alt={char.name} loading="lazy" onError={onImgError} className="w-full h-full object-cover object-top" />
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black to-transparent">
            <h3 className="text-xl font-black">{char.name}</h3>
            <p className="text-xs text-slate-300">Power {power(char)}%. Click to flip.</p>
          </div>
        </div>

        <div className={`${face} border-red-500 [transform:rotateY(180deg)]`}>
          <img src={char.image_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15" />
          <div className="relative h-full p-4 flex flex-col gap-2">
            <h3 className="text-lg font-black text-amber-400">{char.name}</h3>
            <p className="text-xs text-slate-300">{char.alias}, {char.species}, {char.category}</p>
            {STATS.map((s) => (
              <div key={s} className="text-[11px] capitalize">
                <div className="flex justify-between"><span>{s.replace("_", " ")}</span><span>{char[s]} / 7</span></div>
                <div className="h-1.5 bg-slate-800 rounded-full">
                  <div className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400" style={{ width: `${((char[s] || 1) / 7) * 100}%` }} />
                </div>
              </div>
            ))}
            <p className="text-[11px] text-slate-300 overflow-y-auto flex-1">{char.bio}</p>
            <button onClick={(e) => { e.stopPropagation(); router.push(`/character/${char.id}`); }}
              className="py-2 rounded-lg bg-red-600 text-xs font-bold uppercase">
              Open full dossier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}