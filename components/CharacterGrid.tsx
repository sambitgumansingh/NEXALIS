"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Activity, ChevronRight, Zap, ShieldAlert } from "lucide-react";

interface Character {
  id: string;
  name: string;
  alias: string;
  category: string;
  species: string;
  intelligence: number;
  strength: number;
  speed: number;
  durability: number;
  energy_projection: number;
  combat_skills: number;
  bio: string;
  image_url?: string;
}

export default function CharacterGrid({ initialCharacters }: { initialCharacters: Character[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = ["ALL", "HERO", "COSMIC GOD", "ETERNAL", "VILLAIN"];

  const filtered = initialCharacters.filter((char) => {
    const matchesCategory =
      category === "ALL" || char.category?.toUpperCase() === category;
    const matchesSearch =
      char.name.toLowerCase().includes(search.toLowerCase()) ||
      (char.alias && char.alias.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <>
      {/* Search & Filter Bar */}
      <div className="w-full max-w-4xl mx-auto mb-12 bg-slate-950/90 border border-slate-800/90 rounded-2xl p-2.5 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-slate-500 absolute left-4" />
          <input
            type="text"
            placeholder="Search characters, aliases, or species in database..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70 transition-colors"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all whitespace-nowrap border ${
                category === cat
                  ? "bg-gradient-to-r from-red-600 to-amber-600 text-white border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                  : "bg-slate-900/40 border-slate-800/80 text-slate-400 hover:text-white hover:border-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Cards Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-slate-800">
          <p className="text-slate-400 text-sm font-mono">No character dossiers found matching your query.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-28">
          {filtered.map((char) => {
            const isBroken = failedImages[char.id] || !char.image_url;

            return (
              <div
                key={char.id}
                onClick={() => router.push(`/character/${char.id}`)}
                className="cursor-pointer group relative rounded-2xl bg-slate-950/90 border border-slate-800/80 hover:border-red-500/80 transition-all duration-500 flex flex-col justify-between overflow-hidden hover:shadow-[0_0_35px_rgba(239,68,68,0.3)] hover:-translate-y-1.5"
              >
                {/* Hero Portrait Area */}
                <div className="relative w-full h-72 overflow-hidden bg-[#070c18]">
                  {!isBroken ? (
                    <img
                      src={char.image_url}
                      alt={char.name}
                      onError={() => handleImageError(char.id)}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 brightness-90 group-hover:brightness-100"
                      loading="lazy"
                    />
                  ) : (
                    /* Futuristic TVA Hologram Fallback */
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-900 via-[#0a1124] to-slate-950 border-b border-slate-800">
                      <div className="w-16 h-16 rounded-2xl bg-red-950/40 border border-red-500/30 flex items-center justify-center mb-3 shadow-[0_0_25px_rgba(239,68,68,0.2)] group-hover:scale-110 transition-transform">
                        <Zap className="w-8 h-8 text-red-400 animate-pulse" />
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 text-center">
                        CLASSIFIED DOSSIER
                      </span>
                      <span className="text-xs font-mono font-bold text-red-400 uppercase mt-1">
                        TIMELINE VARIANT
                      </span>
                    </div>
                  )}

                  {/* Dark Gradient Overlay for Crisp Text Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                  {/* Badges on Top of Image */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border border-red-500/50 bg-slate-950/80 text-red-300 backdrop-blur-md">
                      {char.category || "HERO"}
                    </span>
                    <span className="text-[9px] font-mono font-semibold text-slate-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur-md">
                      {char.species || "ENHANCED"}
                    </span>
                  </div>

                  {/* Character Name on Gradient */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors drop-shadow-md">
                      {char.name}
                    </h3>
                    <p className="text-xs text-slate-300 font-medium truncate">
                      {char.alias && char.alias !== "-" ? char.alias : char.name}
                    </p>
                  </div>
                </div>

                {/* Bottom Power Meter and Action HUD */}
                <div className="p-4 bg-slate-950 border-t border-slate-800/80">
                  <div className="flex justify-between items-center text-[10px] font-mono uppercase font-bold text-slate-400 mb-2">
                    <span className="flex items-center gap-1">
                      <Activity className="w-3 h-3 text-red-400" /> Power Level
                    </span>
                    <span className="text-amber-400">
                      {Math.round(
                        (((char.intelligence || 1) +
                          (char.strength || 1) +
                          (char.speed || 1) +
                          (char.durability || 1) +
                          (char.energy_projection || 1) +
                          (char.combat_skills || 1)) / 42) * 100
                      )}%
                    </span>
                  </div>

                  {/* 6-Core Segmented Power Bar */}
                  <div className="grid grid-cols-6 gap-1 h-1.5 w-full bg-slate-900 rounded-full p-0.5 border border-slate-800">
                    {[
                      char.intelligence,
                      char.strength,
                      char.speed,
                      char.durability,
                      char.energy_projection,
                      char.combat_skills,
                    ].map((stat, idx) => (
                      <div
                        key={idx}
                        className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400"
                        style={{ opacity: Math.max(0.25, (stat || 1) / 7) }}
                      />
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 group-hover:text-white transition-colors font-mono tracking-wider">
                    <span>OPEN DOSSIER</span>
                    <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-1.5 transition-transform text-red-400" />
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}