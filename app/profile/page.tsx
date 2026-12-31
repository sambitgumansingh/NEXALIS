"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { TIER_STYLE, tierOf, refreshCards } from "@/lib/cards";
import FlipCard from "@/components/FlipCard";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return router.push("/auth");
      const p = await supabase.from("profiles").select("*").eq("id", data.session.user.id).single();
      setProfile({ ...p.data, email: data.session.user.email });
      const c = await supabase.from("user_cards").select("copies, characters(*)");
      setCards((c.data || []).map((row: any) => ({ ...row.characters, copies: row.copies })));
      const all = await supabase.from("characters").select("id", { count: "exact", head: true });
      setTotal(all.count || 0);
    }
    load();
  }, [router]);

  const logout = async () => { await supabase.auth.signOut(); refreshCards(); router.push("/"); };
  if (!profile) return <main className="p-8 text-white">Loading profile...</main>;

  const rank = cards.length >= 100 ? "Avenger Prime" : cards.length >= 30 ? "Field Commander" : cards.length >= 10 ? "Agent" : "Recruit";
  const percent = total ? (cards.length / total) * 100 : 0;
  const shown = cards.filter((c) => filter === "all" || tierOf(c) === filter);

  return (
    <main className="min-h-screen text-white px-4 py-6 pb-36 bg-[radial-gradient(ellipse_at_top,#78350f,#030712_55%)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between text-sm text-slate-300"><Link href="/quest">Quests</Link><button onClick={logout}>Log out</button></div>

        <header className="mt-4 rounded-3xl p-[2px] bg-gradient-to-r from-amber-300 via-amber-700 to-amber-300">
          <div className="rounded-3xl bg-slate-950/95 p-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-24 h-24 shrink-0 rounded-full flex items-center justify-center text-4xl font-black uppercase bg-gradient-to-br from-red-600 to-amber-500 ring-4 ring-amber-300/50">
              {profile.username?.[0]}
            </div>
            <div className="flex-1 w-full">
              <p className="text-xs uppercase tracking-[0.25em] text-amber-400">{rank}</p>
              <h1 className="text-3xl font-black uppercase">{profile.username}</h1>
              <p className="text-sm text-slate-400 break-all">{profile.email}. Joined {new Date(profile.joined).toLocaleDateString()}</p>
              <div className="h-3 mt-4 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-200" style={{ width: `${percent}%` }} />
              </div>
              <p className="text-xs text-slate-400 mt-1">{cards.length} of {total} cards collected</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          {Object.keys(TIER_STYLE).map((t) => (
            <button key={t} onClick={() => setFilter(filter === t ? "all" : t)} aria-pressed={filter === t}
              className={`rounded-2xl border-2 bg-slate-950 p-4 capitalize ${TIER_STYLE[t].replace("animate-pulse", "")} ${filter === t ? "scale-105 bg-slate-800" : ""}`}>
              <span className="block text-3xl font-black">{cards.filter((c) => tierOf(c) === t).length}</span>{t}
            </button>
          ))}
        </div>

        <h2 className="text-2xl font-black uppercase my-6">My vault</h2>
        {!shown.length && <p className="text-slate-400">Nothing here yet. <Link href="/quest" className="underline">Solve a riddle</Link>.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {shown.map((c) => <FlipCard key={c.id} char={c} />)}
        </div>
      </div>
    </main>
  );
}
