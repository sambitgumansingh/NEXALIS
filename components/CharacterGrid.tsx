"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Users, ArrowLeft } from "lucide-react";
import { useTeams } from "@/lib/teams";
import FlipCard from "@/components/FlipCard";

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
  const [teamSlug, setTeamSlug] = useState<string | null>(null);
  const { teams, loading } = useTeams();
  const [limit, setLimit] = useState(24); // cards drawn at once

  const categories = ["ALL", "HERO", "COSMIC GOD", "ETERNAL", "VILLAIN", "TEAMS"];
  const team = teams.find((t) => t.slug === teamSlug);
  const showTeams = category === "TEAMS" && !team;

  const matchesSearch = (char: Character) =>
    char.name.toLowerCase().includes(search.toLowerCase()) ||
    (char.alias && char.alias.toLowerCase().includes(search.toLowerCase()));

  const source: Character[] = category === "TEAMS" && team ? [...team.current, ...team.former] : initialCharacters;
  const filtered = source.filter(
    (char) =>
      (category === "ALL" || category === "TEAMS" || char.category?.toUpperCase() === category) &&
      matchesSearch(char)
  );

  const selectCategory = (cat: string) => {
    setCategory(cat);
    setTeamSlug(null);
    setSearch("");
    setLimit(24);
  };

  return (
    <>
      <div className="w-full max-w-5xl mx-auto mb-12 bg-slate-950/90 border border-slate-800 rounded-2xl p-2.5 shadow-2xl flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-slate-500 absolute left-4" />
          <input
            type="text"
            placeholder={showTeams ? "Search teams..." : "Search characters or aliases..."}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setLimit(24); }}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => selectCategory(cat)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase whitespace-nowrap border transition-all ${
                category === cat
                  ? "bg-gradient-to-r from-red-600 to-amber-600 text-white border-red-500/50"
                  : "bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {cat === "TEAMS" && <Users className="w-4 h-4" />}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {category === "TEAMS" && team && (
        <div className="mb-6">
          <button onClick={() => { setTeamSlug(null); setSearch(""); }} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> All teams
          </button>
          <h2 className="text-4xl font-black uppercase mt-3" style={{ color: team.color }}>{team.name}</h2>
          <p className="text-slate-300 text-sm mt-1">{team.about}</p>
          <button onClick={() => router.push(`/teams/${team.slug}`)} className="mt-2 text-sm text-amber-300 underline">
            Open team details
          </button>
        </div>
      )}

      {showTeams ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-28">
          {loading && <p className="text-slate-400">Loading teams...</p>}
          {teams
            .filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
            .map((t) => (
              <button key={t.id} onClick={() => { setTeamSlug(t.slug); setSearch(""); }} style={{ borderColor: t.color }}
                className="group text-left rounded-2xl overflow-hidden border-2 bg-slate-950 hover:-translate-y-1.5">
                <div className="grid grid-cols-3 h-56 bg-slate-900">
                  {[...t.current, ...t.former].slice(0, 3).map((m: any) => (
                    <img key={m.id} src={m.image_url} alt={m.name} className="w-full h-56 object-cover object-top group-hover:scale-110 transition-transform duration-500" />
                  ))}
                </div>
                <div className="relative p-4 bg-slate-950">
                  <h3 className="text-2xl font-black uppercase" style={{ color: t.color }}>{t.name}</h3>
                  <p className="text-xs text-slate-400">{t.current.length + t.former.length} members</p>
                </div>
              </button>
            ))}
        </section>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 mb-28 bg-slate-900/30 rounded-2xl border border-slate-800">
          <p className="text-slate-400 text-sm">No characters found.</p>
        </div>
      ) : (
        <section key={`${category}-${teamSlug}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-28">
          {filtered.slice(0, limit).map((char) => <FlipCard key={char.id} char={char} />)}
          {filtered.length > limit && (
            <button onClick={() => setLimit(limit + 24)} className="col-span-full mx-auto px-8 py-3 rounded-full bg-red-600 text-sm font-bold uppercase">
              Load more
            </button>
          )}
        </section>
      )}
    </>
  );
}
