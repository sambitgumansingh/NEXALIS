"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { STATS, power } from "@/lib/teams";

export default function BattleArena() {
  const [characters, setCharacters] = useState<any[]>([]);
  const [picks, setPicks] = useState<string[]>(["", ""]);
  const [phase, setPhase] = useState<"ready" | "clash" | "done">("ready");
  const [muted, setMuted] = useState(false);

  const randomId = (list: any[]) => list[Math.floor(Math.random() * list.length)]?.id || "";

  useEffect(() => {
    supabase.from("characters").select("*").order("name").then(({ data }) => {
      setCharacters(data || []);
      setPicks([randomId(data || []), randomId(data || [])]);
    });
  }, []);

  const fighters = picks.map((id) => characters.find((c) => c.id === id));
  const [a, b] = fighters;

  const boom = () => {
    if (muted) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
    osc.onended = () => ctx.close();
  };

  const choose = (i: number, id: string) => {
    setPicks(picks.map((p, j) => (j === i ? id : p)));
    setPhase("ready");
  };

  const fight = () => {
    setPhase("clash");
    boom();
    setTimeout(() => setPhase("done"), 900);
  };

  const winner = a && b && power(a) !== power(b) ? (power(a) > power(b) ? a : b) : null;

  return (
    <main className="min-h-screen bg-[#030712] text-white px-4 py-8 pb-32 overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between text-sm text-slate-400">
          <Link href="/" className="hover:text-white">Back to characters</Link>
          <button onClick={() => setMuted(!muted)}>{muted ? "Sound off" : "Sound on"}</button>
        </div>
        <h1 className="text-5xl sm:text-7xl font-black italic uppercase text-center my-6 text-red-500">Battle arena</h1>

        <div className="grid grid-cols-2 gap-4 sm:gap-10">
          {fighters.map((hero, i) => (
            <div key={i}>
              <select value={picks[i]} onChange={(e) => choose(i, e.target.value)} aria-label={`Fighter ${i + 1}`}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm mb-3">
                {characters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {hero && (
                <img src={hero.image_url} alt={hero.name} onError={(e) => { e.currentTarget.src = "/arc-reactor.png"; }}
                  className={`w-full h-64 sm:h-96 object-cover object-top rounded-2xl border-4 transition-all duration-500 ${
                    phase === "clash" ? (i === 0 ? "clash-left" : "clash-right") : ""
                  } ${phase === "done" && winner ? (winner.id === hero.id ? "border-amber-400 scale-105" : "border-slate-800 grayscale opacity-50") : "border-red-600"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="text-center my-6">
          <button onClick={fight} disabled={!a || !b || phase === "clash"}
            className="px-10 py-3 rounded-full bg-gradient-to-r from-red-600 to-amber-500 text-xl font-black uppercase disabled:opacity-50">
            Fight
          </button>
          {phase === "done" && <h2 className="text-3xl font-black uppercase mt-4 text-amber-400">{winner ? `${winner.name} wins!` : "It's a draw!"}</h2>}
        </div>

        {phase === "done" && a && b && (() => {
          const label = (s: string) => s.replace("_", " ");
          const total = (h: any) => STATS.reduce((sum, s) => sum + (h[s] || 1), 0);
          return (
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              {[[a, b], [b, a]].map(([me, foe], i) => {
                const wins = STATS.filter((s) => me[s] > foe[s]).sort((x, y) => me[y] - foe[y] - (me[x] - foe[x]));
                return (
                  <div key={i} className="border border-slate-700 rounded-xl p-4 text-sm">
                    <h3 className="font-black text-lg">{me.name}</h3>
                    <p>Total: {total(me)} of 42</p>
                    <p className="capitalize">Dominating stat: {wins[0] ? `${label(wins[0])}, ahead by ${me[wins[0]] - foe[wins[0]]}` : "none"}</p>
                    <p className="capitalize text-slate-400">Leads in: {wins.map(label).join(", ") || "nothing"}</p>
                  </div>
                );
              })}
              <p className="sm:col-span-2 text-center text-slate-300 text-sm">
                {winner ? `${winner.name} wins because the six stats add up higher: ${Math.max(total(a), total(b))} against ${Math.min(total(a), total(b))}.` : "Both heroes have the same total."}
              </p>
            </div>
          );
        })()}

        {phase === "done" && a && b && (
          <table className="w-full text-center text-sm">
            <tbody>
              {STATS.map((s) => (
                <tr key={s} className="border-b border-slate-800">
                  <td className={`py-2 ${a[s] > b[s] ? "text-amber-400 font-bold" : ""}`}>{a[s]}</td>
                  <td className="capitalize text-slate-400">{s.replace("_", " ")}</td>
                  <td className={b[s] > a[s] ? "text-amber-400 font-bold" : ""}>{b[s]}</td>
                </tr>
              ))}
              <tr className="font-bold"><td className="py-2">{power(a)}%</td><td>Site rating</td><td>{power(b)}%</td></tr>
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
