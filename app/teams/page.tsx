"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Swords } from "lucide-react";
import CompanionPets from "@/components/companionpets";
import { power, teamPower, useTeams } from "@/lib/teams";

export default function TeamsPage() {
  const { teams, loading } = useTeams();
  const [picks, setPicks] = useState(["avengers", "x-men"]);

  // Versus uses the five strongest of everyone who has served
  const squads = teams.map((team) => ({
    ...team,
    best: [...team.current, ...team.former].sort((x, y) => power(y) - power(x)).slice(0, 5),
  }));
  const empty = { id: "", name: "", color: "#fff", best: [] as any[] };
  const [a, b] = picks.map((slug) => squads.find((t) => t.slug === slug) || empty);
  const scoreA = teamPower(a.best);
  const scoreB = teamPower(b.best);

  return (
    <main className="min-h-screen bg-[#030712] text-white px-4 sm:px-8 py-8 pb-40">
      <div className="max-w-6xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to characters
        </Link>
        <h1 className="text-5xl sm:text-7xl font-black uppercase tracking-tight mt-6 mb-8">Teams</h1>
        {loading && <p className="text-slate-400 mb-6">Loading rosters...</p>}

        <div className="grid sm:grid-cols-2 gap-4">
          {squads.map((team) => (
            <Link key={team.id} href={`/teams/${team.slug}`} style={{ borderLeftColor: team.color }}
              className="block border border-slate-800 border-l-8 rounded-xl p-5 bg-slate-950 hover:bg-slate-900 transition-colors">
              <div className="flex gap-1 h-52 mb-4 rounded-lg overflow-hidden bg-slate-900">
                {[...team.current, ...team.former].slice(0, 4).map((m: any) => (
                  <img key={m.id} src={m.image_url} alt={m.name} className="flex-1 min-w-0 h-full object-cover object-top" />
                ))}
              </div>
              <h2 className="text-2xl font-black uppercase" style={{ color: team.color }}>{team.name}</h2>
              <p className="text-sm text-slate-300 mt-1">{team.about}</p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-slate-400">{team.current.length} current, {team.former.length} former or ally</span>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-12 border border-slate-800 rounded-2xl p-6 bg-slate-950">
          <h2 className="text-2xl font-black uppercase flex items-center gap-2"><Swords className="w-6 h-6 text-red-500" /> Team versus</h2>
          <p className="text-sm text-slate-400 mt-1">Compares each team's five strongest members, past or present.</p>
          <div className="grid grid-cols-2 gap-4 mt-5">
            {[a, b].map((team, i) => (
              <div key={i}>
                <select value={picks[i]} aria-label={`Team ${i + 1}`}
                  onChange={(e) => setPicks(picks.map((p, j) => (j === i ? e.target.value : p)))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm">
                  {teams.map((t) => <option key={t.id} value={t.slug}>{t.name}</option>)}
                </select>
                <p className="text-5xl font-black mt-4" style={{ color: team.color }}>{teamPower(team.best)}%</p>
                <ul className="mt-2 text-sm text-slate-300">
                  {team.best.map((m: any) => <li key={m.id}>{m.name}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-lg font-bold">
            {!a.best.length || !b.best.length ? "Not enough members to compare." : scoreA === scoreB ? "It's a draw." : `${scoreA > scoreB ? a.name : b.name} win on average power.`}
          </p>
        </section>
      </div>
      <CompanionPets />
    </main>
  );
}
