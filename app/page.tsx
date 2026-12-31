"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { power } from "@/lib/teams";
import { onImgError } from "@/lib/img";
import { supabase } from "@/lib/supabaseClient";
import CompanionPets from "@/components/companionpets";
import CharacterGrid from "@/components/CharacterGrid";
import SplashScreen from "@/components/SplashScreen";
import { Shield, Sparkles, Shuffle } from "lucide-react";

export default function MarvelNexusHome() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState<boolean | null>(null); // null while checking

  // The splash plays once per browser tab, not again on refresh
  useEffect(() => {
    setShowSplash(!sessionStorage.getItem("splashSeen"));
  }, []);
  const [characters, setCharacters] = useState<any[]>([]);
  const [summoned, setSummoned] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const { data, error } = await supabase.from("characters").select("*").order("name", { ascending: true });
        if (error) console.error("Supabase Error:", error.message);
        else if (data) setCharacters(data);

      } catch (err: any) {
        console.error("Supabase Exception:", err.message);
      }
    }
    loadData();
  }, []);

  const finishSplash = useCallback(() => {
    sessionStorage.setItem("splashSeen", "1");
    setShowSplash(false);
  }, []);

  const summonHero = () => {
    if (!characters.length) return;
    setSummoned(characters[Math.floor(Math.random() * characters.length)]);
  };

  // Nothing from the home page renders until the splash ends
  if (showSplash === null) return <main className="min-h-screen bg-[#030712]" />;
  if (showSplash) return <SplashScreen onComplete={finishSplash} />;

  return (
    <>
      <main className="min-h-screen bg-[#030712] text-white relative selection:bg-red-600 selection:text-white overflow-x-hidden">
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-b from-red-600/25 via-amber-500/15 to-transparent blur-[160px]" />
        </div>

        <header className="sticky top-0 z-40 bg-[#030712]/90 backdrop-blur-xl border-b-2 border-red-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-3">
              <span className="bg-red-600 p-2 rounded"><Shield className="w-5 h-5" /></span>
              <span className="hidden sm:block">
                <span className="block text-xl font-black italic uppercase leading-none">Nexalis</span>
                <span className="hidden sm:block text-xs text-amber-300">Excelsior, true believers!</span>
              </span>
            </Link>

            <nav className="flex items-center gap-2">
              <Link href="/quest" className="text-sm font-bold uppercase">Quests</Link>
              <Link href="/profile" className="text-sm font-bold uppercase text-amber-300">Profile</Link>
              <button onClick={summonHero} className="flex items-center gap-2 px-4 py-2 rounded border border-amber-400 text-amber-300 text-sm font-black uppercase hover:bg-amber-400 hover:text-black">
                <Shuffle className="w-4 h-4" /> <span className="hidden sm:inline">Summon a hero</span>
              </button>
            </nav>
          </div>
        </header>

        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
          <div className="relative rounded-3xl overflow-hidden border border-slate-800">
            <img src="/marvel-universe.webp" alt="The Marvel Universe" className="ken-burns w-full h-[320px] sm:h-[500px] object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-10 text-center px-4">
              <h1 className="text-6xl sm:text-9xl font-black uppercase tracking-tight leading-none bg-gradient-to-r from-red-500 via-amber-300 to-red-500 bg-clip-text text-transparent">Nexalis</h1>
              <p className="flex items-center gap-2 text-sm text-slate-200 mt-3">
                <Sparkles className="w-4 h-4 text-amber-400" /> {characters.length || "..."} heroes and villains. Pick your side.
              </p>
            </div>
          </div>
        </section>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CharacterGrid initialCharacters={characters} />
        </div>
        {summoned && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setSummoned(null)}>
            <div onClick={(e) => e.stopPropagation()} className="card-reveal w-64 rounded-2xl border-2 border-amber-400 overflow-hidden bg-slate-950 text-center">
              <img src={summoned.image_url} alt={summoned.name} onError={onImgError} className="w-full h-72 object-cover object-top" />
              <div className="p-4 space-y-2">
                <h3 className="text-xl font-black">{summoned.name}</h3>
                <p className="text-amber-300 font-bold">Power {power(summoned)}%</p>
                <p className="text-xs text-slate-400">Collect this card to reveal the full dossier.</p>
                <Link href="/quest" className="block py-2 rounded-lg bg-red-600 text-sm font-bold uppercase">Go to Quests</Link>
                <button onClick={() => setSummoned(null)} className="text-sm underline">Close</button>
              </div>
            </div>
          </div>
        )}

        <CompanionPets />
      </main>
    </>
  );
}
