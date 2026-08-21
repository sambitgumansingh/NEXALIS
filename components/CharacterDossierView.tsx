"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, Shield, Zap, Activity, Brain, 
  Flame, Crosshair, Sparkles, AlertTriangle 
} from "lucide-react";
import CompanionPets from "@/components/companionpets";

interface HeroData {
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

export default function CharacterDossierView({ hero }: { hero: HeroData }) {
  const [imgError, setImgError] = useState(false);

  const statItems = [
    { label: "Intelligence", value: hero.intelligence || 1, icon: Brain, color: "from-blue-500 to-cyan-400" },
    { label: "Strength", value: hero.strength || 1, icon: Flame, color: "from-red-500 to-orange-400" },
    { label: "Speed", value: hero.speed || 1, icon: Zap, color: "from-amber-400 to-yellow-300" },
    { label: "Durability", value: hero.durability || 1, icon: Shield, color: "from-emerald-500 to-teal-400" },
    { label: "Energy Projection", value: hero.energy_projection || 1, icon: Sparkles, color: "from-purple-500 to-indigo-400" },
    { label: "Combat Skills", value: hero.combat_skills || 1, icon: Crosshair, color: "from-rose-500 to-red-400" },
  ];

  const overallRating = Math.round(
    (((hero.intelligence || 1) + (hero.strength || 1) + (hero.speed || 1) + (hero.durability || 1) + (hero.energy_projection || 1) + (hero.combat_skills || 1)) / 42) * 100
  );

  return (
    <main className="min-h-screen bg-[#030712] text-white selection:bg-red-600 relative overflow-hidden font-sans pb-24">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-red-600/10 blur-[180px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-cyan-600/10 blur-[180px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 px-4 py-2 rounded-xl backdrop-blur-md transition-all hover:border-red-500/50 mb-8"
        >
          <ArrowLeft className="w-4 h-4 text-red-400" /> Back to Codices
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Full HD Portrait */}
          <div className="lg:col-span-5 relative group">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
              {hero.image_url && !imgError ? (
                <img
                  src={hero.image_url}
                  alt={hero.name}
                  onError={() => setImgError(true)}
                  className="w-full h-[540px] sm:h-[620px] object-cover object-top"
                />
              ) : (
                <div className="w-full h-[540px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-[#070c18] p-8 text-center">
                  <div className="w-24 h-24 rounded-3xl bg-red-950/40 border border-red-500/30 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                    <Zap className="w-12 h-12 text-red-400 animate-pulse" />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-[0.2em] text-slate-400">
                    TVA CLASSIFIED DOSSIER
                  </span>
                  <span className="text-sm font-mono font-bold text-red-400 uppercase mt-1">
                    MULTIVERSE VARIANT #616
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6">
                <div className="inline-block px-3 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase bg-red-600/90 text-white shadow-lg mb-2">
                  {hero.category || "HERO"}
                </div>
                <h1 className="text-4xl sm:text-5xl font-black uppercase text-white tracking-tight">
                  {hero.name}
                </h1>
                <p className="text-amber-400 font-mono text-sm tracking-wide mt-1">
                  {hero.alias && hero.alias !== "-" ? hero.alias : "CLASSIFIED IDENTITY"}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Classified TVA Dossier & Power Radar */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/80 border border-slate-800/80 backdrop-blur-xl shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 block">
                    SPECIES CLASSIFICATION
                  </span>
                  <span className="text-lg font-black uppercase text-white">
                    {hero.species || "Enhanced Being"}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 block">
                    TOTAL COMBAT THREAT
                  </span>
                  <span className="text-2xl font-black text-amber-400 font-mono">
                    {overallRating}%
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> TVA Intelligence Dossier
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {hero.bio || "No further classified intelligence available for this timeline variant."}
                </p>
              </div>
            </div>

            {/* Official Marvel Power Grid */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/80 border border-slate-800/80 backdrop-blur-xl shadow-2xl">
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                <Activity className="w-4 h-4 text-red-500" /> Official Marvel Power Grid (Tier 1 - 7)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {statItems.map((item, index) => {
                  const Icon = item.icon;
                  const percent = Math.round((item.value / 7) * 100);

                  return (
                    <div
                      key={index}
                      className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between text-xs font-mono mb-3">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Icon className="w-4 h-4 text-red-400" />
                          <span className="font-semibold">{item.label}</span>
                        </div>
                        <span className="text-amber-400 font-bold text-sm">
                          {item.value} / 7
                        </span>
                      </div>

                      <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-1000`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <CompanionPets />
    </main>
  );
}