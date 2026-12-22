"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import CompanionPets from "@/components/companionpets";
import CharacterGrid from "@/components/CharacterGrid";
import SplashScreen from "@/components/SplashScreen";
import { Shield, Sparkles, Database } from "lucide-react";

export default function MarvelNexusHome() {
  const [showSplash, setShowSplash] = useState(false);
  const [characters, setCharacters] = useState<any[]>([]);


  useEffect(() => {
  const splashSeen = sessionStorage.getItem("nexalis-splash-seen");

  if (!splashSeen) {
    setShowSplash(true);
  }
}, []);

  useEffect(() => {
    async function loadData() {
      try {
        const { data, error } = await supabase
          .from("characters")
          .select("*")
          .order("name", { ascending: true });

        if (error) {
          console.error("Supabase Error:", error.message);
        } else if (data) {
          setCharacters(data);
        }
      } catch (err: any) {
        console.error("Supabase Exception:", err.message);
      }
    }
    loadData();
  }, []);

  return (
    <>
    
     {showSplash && (
  <SplashScreen
    onComplete={() => {
      sessionStorage.setItem("nexalis-splash-seen", "true");
      setShowSplash(false);
    }}
  />
)}

      {/* Main Home Page */}
      <main className="min-h-screen bg-[#030712] text-white relative selection:bg-red-600 selection:text-white overflow-x-hidden">
        {/* Background Lights */}
        <div className="fixed inset-0 pointer-events-none">
          <div 
            className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)', backgroundSize: '48px 48px' }}
          />
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-b from-red-600/25 via-amber-500/15 to-transparent blur-[160px]" />
        </div>

        {/* Top TVA Navigation Bar */}
        <header className="sticky top-0 z-40 bg-[#030712]/80 backdrop-blur-xl border-b border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 via-amber-600 to-rose-700 p-0.5 shadow-[0_0_20px_rgba(239,68,68,0.6)] flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Shield className="w-4 h-4 text-red-500" />
                </div>
              </div>
              <div>
                <span className="text-[10px] tracking-[0.3em] font-mono uppercase text-red-400 font-bold block leading-none">
                  TVA TERMINAL // EARTH-616
                </span>
                <span className="text-lg font-black tracking-wider uppercase text-white drop-shadow">
                  NEXALIS
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-full px-3.5 py-1.5 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-mono text-slate-300 font-semibold tracking-wider flex items-center gap-1.5">
                <Database className="w-3 h-3 text-emerald-400" />
                {characters.length > 0 ? `ONLINE // ${characters.length} DOSSIERS` : "CONNECTING..."}
              </span>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative w-full pt-6 pb-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative w-full rounded-3xl overflow-hidden border border-slate-800 bg-[#070c18] shadow-[0_0_60px_rgba(0,0,0,0.8)]">
              <div className="relative w-full h-[320px] sm:h-[440px] md:h-[500px]">
                <img
                  src="/marvel-universe.webp"
                  alt="The Marvel Universe - Nexalis"
                  className="w-full h-full object-cover object-center brightness-90 filter contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#030712]/70 via-transparent to-[#030712]/70" />
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-end pb-8 sm:pb-12 text-center px-4">
                <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-amber-500/40 bg-black/70 backdrop-blur-md mb-4 shadow-lg">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] font-bold text-amber-300">
                    Omniversal Character Codices
                  </span>
                </div>

                <h1 className="text-6xl sm:text-8xl md:text-9xl font-black uppercase tracking-tight leading-none drop-shadow-[0_10px_35px_rgba(0,0,0,0.9)]">
                  <span className="bg-gradient-to-r from-red-500 via-amber-300 to-red-500 bg-clip-text text-transparent">
                    NEXALIS
                  </span>
                </h1>

                <p className="text-slate-300 text-xs sm:text-sm font-mono tracking-widest uppercase mt-3 max-w-xl drop-shadow">
                  Official Classified Multiverse Records • Power Ratings • TVA Intelligence
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Character Database Grid */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CharacterGrid initialCharacters={characters} />
        </div>

        {/* Floating AI Pets */}
        <CompanionPets />
      </main>
    </>
  );
}