"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { TIER_STYLE, refreshCards } from "@/lib/cards";
import { onImgError } from "@/lib/img";

export default function QuestPage() {
  const [riddle, setRiddle] = useState<any>(null);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<any>(null);
  const [message, setMessage] = useState("Loading...");

  const load = async () => {
    setResult(null); setGuess(""); setRiddle(null);
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) return setMessage("Log in to start collecting.");
    const { data, error } = await supabase.rpc("next_riddle");
    setRiddle(data?.[0] || null);
    setMessage(error?.message || (data?.length ? "" : "No riddles left today. Come back tomorrow."));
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

  const d = riddle?.difficulty || 1;
  const odds = [["Drop chance", 40 + 15 * d], ["Gold", 8 * d], ["Elite", 3 * d], ["Supreme", d]];

  return (
    <main className="min-h-screen text-white px-4 py-6 pb-36 bg-[radial-gradient(ellipse_at_top,#7f1d1d,#030712_60%)]">
      <div className="max-w-xl mx-auto text-center">
        <div className="flex justify-between text-sm text-slate-300"><Link href="/profile">My collection</Link><Link href="/auth">Account</Link></div>
        <h1 className="text-5xl font-black uppercase my-6 bg-gradient-to-b from-amber-200 to-amber-600 bg-clip-text text-transparent">Quest vault</h1>

        {riddle && !result && (
          <div className="rounded-3xl p-[2px] bg-gradient-to-br from-amber-300 via-red-600 to-purple-600">
            <div className="rounded-3xl bg-slate-950/95 p-6 space-y-4">
              <p className="text-amber-400 text-2xl" aria-label={`Difficulty ${d} of 3`}>{"★".repeat(d)}{"☆".repeat(3 - d)}</p>
              <p className="text-xl sm:text-2xl font-bold">{riddle.question}</p>
              <input value={guess} onChange={(e) => setGuess(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Your answer" aria-label="Your answer"
                className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 outline-none rounded-xl p-4 text-center text-base" />
              <button onClick={submit} className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 font-black uppercase">Unlock</button>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {odds.map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-slate-900 p-2"><p className="text-lg font-black">{value}%</p><p className="text-slate-400">{label}</p></div>
                ))}
              </div>
              <p className="text-xs text-slate-500">Tier odds apply when a card drops.</p>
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
        {(result || riddle) && <button onClick={load} className="mt-6 px-6 py-2 rounded-full border border-amber-400 text-sm font-bold uppercase">Next riddle</button>}
      </div>
    </main>
  );
}
