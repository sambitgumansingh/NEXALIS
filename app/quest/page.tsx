"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { TIER_STYLE, refreshCards } from "@/lib/cards";
import { onImgError } from "@/lib/img";

const VAULTS = [
  { name: "Normal", drop: 70, tries: 3, color: "border-slate-400" },
  { name: "Gold", drop: 60, tries: 3, color: "border-yellow-400" },
  { name: "Elite", drop: 55, tries: 2, color: "border-purple-500" },
  { name: "Supreme", drop: 45, tries: 2, color: "border-red-500" },
];

export default function QuestPage() {
  const [level, setLevel] = useState(1);
  const [riddle, setRiddle] = useState<any>(null);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<any>(null);
  const [message, setMessage] = useState("Loading...");

  const load = async (next = level) => {
    setLevel(next);
    setResult(null); setGuess(""); setRiddle(null);
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) return setMessage("Log in to start collecting.");
    const { data, error } = await supabase.rpc("next_riddle", { level: next });
    setRiddle(data?.[0] || null);
    setMessage(error?.message || (data?.length ? "" : "This vault is cleared for today. Try another one."));
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!guess.trim()) return;
    const { data, error } = await supabase.rpc("solve_riddle", { rid: riddle.id, guess });
    if (error) return setMessage(error.message);
    if (data.correct === false) return setMessage(data.left > 0 ? `Wrong. ${data.left} tries left.` : "Out of tries for this one.");
    setMessage("");
    setResult(data);
    refreshCards();
  };

  const vault = VAULTS[level - 1];

  return (
    <main className="min-h-screen text-white px-4 py-6 pb-36 bg-[radial-gradient(ellipse_at_top,#7f1d1d,#030712_60%)]">
      <div className="max-w-xl mx-auto text-center">
        <div className="flex justify-between text-sm text-slate-300"><Link href="/profile">My collection</Link><Link href="/auth">Account</Link></div>
        <h1 className="text-5xl font-black uppercase my-6 bg-gradient-to-b from-amber-200 to-amber-600 bg-clip-text text-transparent">Quest vault</h1>

        <div className="grid grid-cols-4 gap-2 mb-5">
          {VAULTS.map((v, i) => (
            <button key={v.name} onClick={() => load(i + 1)} aria-pressed={level === i + 1}
              className={`rounded-xl border-2 py-3 text-xs font-black uppercase ${v.color} ${level === i + 1 ? "bg-white/15 scale-105" : "bg-slate-950"}`}>
              {v.name}<span className="block text-amber-300">{"★".repeat(i + 1)}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400 mb-4">{vault.name} vault: {vault.tries} tries per question, {vault.drop}% chance of a {vault.name} card when correct.</p>

        {riddle && !result && (
          <div className="rounded-3xl p-[2px] bg-gradient-to-br from-amber-300 via-red-600 to-purple-600">
            <div className="rounded-3xl bg-slate-950/95 p-6 space-y-4">
              <p className="text-xl sm:text-2xl font-bold">{riddle.question}</p>
              <input value={guess} onChange={(e) => setGuess(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Your answer" aria-label="Your answer"
                className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 outline-none rounded-xl p-4 text-center text-base" />
              <button onClick={submit} className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 font-black uppercase">Unlock</button>
            </div>
          </div>
        )}
        <p role="status" className="mt-4 text-amber-200">{message}</p>

        {result && (result.card ? (
          <div className={`card-reveal relative mx-auto w-64 rounded-2xl border-4 overflow-hidden bg-slate-950 ${TIER_STYLE[result.tier]}`}>
            <img src={result.card.image_url} alt={result.card.name} onError={onImgError} className="w-full h-80 object-cover object-top" />
            <div className="foil absolute inset-0 pointer-events-none" />
            <p className="text-xl font-black p-2">{result.card.name}</p>
            <p className="uppercase text-xs pb-3 tracking-widest">{result.tier} {result.duplicate ? "duplicate" : "new card"}</p>
          </div>
        ) : <p className="text-lg">Correct, but the vault stayed shut this time.</p>)}
        {(result || riddle) && <button onClick={() => load()} className="mt-6 px-6 py-2 rounded-full border border-amber-400 text-sm font-bold uppercase">Next riddle</button>}
      </div>
    </main>
  );
}
