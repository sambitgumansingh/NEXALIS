"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { power, teamPower } from "@/lib/teams";
import { onImgError } from "@/lib/img";

export default function Multiverse() {
  const [universes, setUniverses] = useState<any[]>([]);
  const [characters, setCharacters] = useState<any[]>([]);
  const [open, setOpen] = useState("");
  const [target, setTarget] = useState("Earth-1610");
  const [squad, setSquad] = useState<any[]>([]);
  const [time, setTime] = useState<number | null>(null);
  const [result, setResult] = useState("");

  useEffect(() => {
    supabase.from("universes").select("*").order("year").then(({ data }) => setUniverses(data || []));
    supabase.from("characters").select("*").then(({ data }) => setCharacters(data || []));
  }, []);

  // Countdown, then resolve the incursion
  useEffect(() => {
    if (time === null) return;
    if (time > 0) {
      const t = setTimeout(() => setTime(time - 1), 1000);
      return () => clearTimeout(t);
    }
    const chance = squad.length ? teamPower(squad) : 0;
    setResult(Math.random() * 100 < chance ? "Incursion stopped. Both Earths survive." : "The worlds collided. Both Earths are lost.");
    setTime(null);
  }, [time, squad]);

  const draft = () => {
    setSquad([...characters].sort(() => Math.random() - 0.5).slice(0, 5));
    setResult("");
  };
  const other = universes.find((u) => u.designation === target);
  const running = time !== null;

  return (
    <main className="min-h-screen bg-[#030712] text-white px-4 py-8 pb-32 overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">Back to characters</Link>
        <h1 className="text-5xl sm:text-7xl font-black uppercase mt-4 text-amber-400">Multiverse</h1>
        <p className="text-slate-400 mb-8">Branches ordered by the year they first appeared. Select one to read it.</p>

        <div className="relative border-l-4 border-amber-400 ml-3">
          {universes.map((u) => (
            <button key={u.id} onClick={() => setOpen(open === u.id ? "" : u.id)} className="flex items-start w-full text-left mb-5">
              <span className="w-10 h-1 mt-4 shrink-0" style={{ background: u.color }} />
              <span className="flex-1 border rounded-xl p-3 bg-slate-950" style={{ borderColor: u.color }}>
                <span className="block font-black">{u.designation}: {u.name}</span>
                <span className="text-xs text-slate-400">{u.year}</span>
                {open === u.id && <span className="block text-sm mt-2">{u.about} {u.story}{u.heroes && <span className="block mt-2 text-amber-300">Key characters: {u.heroes}</span>}</span>}
              </span>
            </button>
          ))}
        </div>

        <section className="mt-12 border-2 border-red-600 rounded-2xl p-5 text-center">
          <h2 className="text-3xl font-black uppercase text-red-500">Incursion alert</h2>
          <p className="text-sm text-slate-400">Another Earth is on a collision course. Draft five heroes and hold it back. A fan game: your squad’s average rating is the success chance.</p>
          <select value={target} disabled={running} onChange={(e) => { setTarget(e.target.value); setResult(""); }} aria-label="Colliding universe"
            className="mt-4 bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm">
            {universes.filter((u) => u.designation !== "Earth-616").map((u) => <option key={u.id} value={u.designation}>{u.designation}: {u.name}</option>)}
          </select>

          <div className="flex items-center justify-between h-40 max-w-lg mx-auto my-4">
            {["#2563eb", other?.color || "#f97316"].map((color, i) => (
              <div key={i} className="w-28 h-28 rounded-full transition-transform ease-in"
                style={{ background: `radial-gradient(circle at 30% 30%, white, ${color} 40%, black)`, boxShadow: `0 0 40px ${color}`,
                  transitionDuration: running ? "10s" : "0.5s", transform: running ? `translateX(${i ? "-" : ""}90%)` : "none" }} />
            ))}
          </div>
          {running && <p className="text-5xl font-black animate-pulse">{time}</p>}

          <div className="grid grid-cols-5 gap-2 max-w-lg mx-auto">
            {squad.map((h) => (
              <div key={h.id} className="text-xs">
                <img src={h.image_url} alt={h.name} onError={onImgError} className="w-full h-24 object-cover object-top rounded-lg" />
                <p className="truncate">{h.name}</p>
                <p className="text-amber-400">{power(h)}%</p>
              </div>
            ))}
          </div>
          {squad.length > 0 && <p className="mt-2 font-bold">Success chance: {teamPower(squad)}%</p>}

          <div className="flex justify-center gap-3 mt-4">
            <button onClick={draft} disabled={running || !characters.length} className="px-5 py-2 rounded-full border border-amber-400 text-sm font-bold disabled:opacity-40">Draft heroes</button>
            <button onClick={() => { setResult(""); setTime(10); }} disabled={running || !squad.length} className="px-5 py-2 rounded-full bg-red-600 text-sm font-bold disabled:opacity-40">Stop the incursion</button>
          </div>
          {result && <p role="status" className="mt-4 text-2xl font-black">{result}</p>}
        </section>
      </div>
    </main>
  );
}
