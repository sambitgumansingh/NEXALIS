"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CompanionPets from "@/components/companionpets";
import { STATS, power, teamPower, useTeams } from "@/lib/teams";

export default function TeamDossier() {
  const { id } = useParams<{ id: string }>();
  const { teams, loading } = useTeams();
  const team = teams.find((t) => t.slug === id);

  if (loading) return <main className="p-8">Loading team...</main>;
  if (!team) return <main className="p-8">Team not found. <Link href="/teams" className="underline">See all teams</Link></main>;

  const current: any[] = team.current;
  const former: any[] = team.former;

  return (
    <main className="min-h-screen bg-[#030712] text-white px-4 sm:px-8 py-8 pb-40">
      <div className="max-w-6xl mx-auto">
        <Link href="/teams" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> All teams
        </Link>

        <header className="mt-6 border-b-4 pb-6" style={{ borderColor: team.color }}>
          {team.image_url && <img src={team.image_url} alt={team.name} className="w-full max-w-sm h-80 object-cover object-top rounded-2xl mb-6" />}
          <h1 className="text-5xl sm:text-7xl font-black uppercase tracking-tight" style={{ color: team.color }}>{team.name}</h1>
          <p className="text-lg italic mt-2">“{team.motto}”</p>
          <p className="text-slate-300 mt-3 max-w-2xl">{team.about}</p>
          <dl className="grid sm:grid-cols-3 gap-4 mt-6 text-sm">
            {[["First appearance", team.debut], ["Headquarters", team.hq], ["Founding members", team.founders]].map(([label, value]) => (
              <div key={label}><dt className="text-slate-500">{label}</dt><dd className="font-semibold">{value}</dd></div>
            ))}
          </dl>
        </header>

        {current.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-bold mb-4">Current roster average: {teamPower(current)}% power</h2>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {STATS.map((s) => {
                const avg = current.reduce((sum, m) => sum + (m[s] || 1), 0) / current.length;
                return (
                  <div key={s}>
                    <div className="flex justify-between text-sm capitalize"><span>{s.replace("_", " ")}</span><span>{avg.toFixed(1)} / 7</span></div>
                    <div className="h-2 bg-slate-800 rounded-full mt-1">
                      <div className="h-full rounded-full" style={{ width: `${(avg / 7) * 100}%`, backgroundColor: team.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {[["Current members", current], ["Former members and allies", former]].map(([title, list]: any) => (
          <section key={title} className="mt-10">
            <h2 className="text-xl font-bold mb-4">{title} ({list.length})</h2>
            {!list.length && <p className="text-slate-500 text-sm">No characters in your database match yet.</p>}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {list.map((m: any, i: number) => (
                <Link key={m.id} href={`/character/${m.id}`} className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950 hover:border-slate-500">
                  <img src={m.image_url} alt={m.name} loading="lazy" className="w-full h-44 object-cover object-top" />
                  <div className="p-2">
                    <p className="font-bold text-sm truncate">{m.name}</p>
                    <p className="text-xs text-slate-400">{power(m)}% power{title === "Current members" && i === 0 ? ", strongest" : ""}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
      <CompanionPets />
    </main>
  );
}
