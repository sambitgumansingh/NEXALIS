"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { TIER_STYLE, tierOf, refreshCards } from "@/lib/cards";
import { power } from "@/lib/teams";
import FlipCard from "@/components/FlipCard";

const FIELDS = [["codename", "Codename"], ["city", "Base of operations"], ["side", "Civil War side"], ["dream_power", "Power I wish I had"], ["favorite_villain", "Favourite villain"], ["favorite_comic", "Favourite comic"], ["favorite_hero", "Favourite hero"], ["favorite_team", "Favourite team"], ["favorite_movie", "Favourite movie"], ["next_movie", "Movie I want to see"], ["bio", "About me"]];

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [hero, setHero] = useState<any>(null);
  const [stats, setStats] = useState<any[]>([]);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  const findHero = async (name?: string) => {
    if (!name) return setHero(null);
    const { data } = await supabase.from("characters").select("*").ilike("name", name.trim()).limit(1);
    setHero(data?.[0] || null);
  };

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return router.push("/auth");
      const p = await supabase.from("profiles").select("*").eq("id", data.session.user.id).single();
      setProfile({ ...p.data, id: data.session.user.id, email: data.session.user.email });
      findHero(p.data?.favorite_hero);
      const c = await supabase.from("user_cards").select("copies, characters(*)");
      setCards((c.data || []).map((row: any) => ({ ...row.characters, copies: row.copies })));
      const s = await supabase.rpc("my_stats");
      setStats(s.data || []);
    }
    load();
  }, [router]);

  const save = async () => {
    const changes = Object.fromEntries(FIELDS.map(([key]) => [key, profile[key] || null]));
    const { error } = await supabase.from("profiles").update(changes).eq("id", profile.id);
    if (error) return setMessage(error.message);
    setMessage("File updated.");
    setEditing(false);
    findHero(profile.favorite_hero);
  };

  const logout = async () => { await supabase.auth.signOut(); refreshCards(); router.push("/"); };
  if (!profile) return <main className="p-8 text-white">Opening your file...</main>;

  const sum = (key: string) => stats.reduce((n, row) => n + Number(row[key]), 0);
  const solved = sum("solved");
  const accuracy = sum("tries") ? Math.round((solved / sum("tries")) * 100) : 0;
  const xp = stats.reduce((n, row) => n + Number(row.solved) * row.difficulty * 25, 0);
  const strongest = [...cards].sort((a, b) => power(b) - power(a))[0];
  const badges = [
    ["First card", cards.length >= 1], ["Collector: 10 cards", cards.length >= 10],
    ["Scholar: 10 quests", solved >= 10], ["Elite owner", cards.some((c) => tierOf(c) === "elite")],
    ["Supreme owner", cards.some((c) => tierOf(c) === "supreme")], ["Sharp mind: 80% accuracy", solved >= 5 && accuracy >= 80],
  ] as [string, boolean][];
  const level = cards.length >= 100 ? 7 : cards.length >= 50 ? 5 : cards.length >= 10 ? 3 : 1;

  return (
    <main className="min-h-screen text-white px-4 py-6 pb-32 bg-[#07090f]">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between text-sm text-slate-300"><Link href="/quest">Quests</Link><button onClick={logout}>Log out</button></div>

        <header className="relative mt-4 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
          {hero && <img src={hero.image_url} alt="" className="absolute inset-y-0 right-0 h-full w-1/2 object-cover object-top opacity-40" />}
          <div className="bg-red-700 px-4 py-2 flex justify-between text-xs font-black uppercase tracking-widest">
            <span>S.H.I.E.L.D. personnel file</span><span>Clearance {level}</span>
          </div>
          <div className="relative p-5">
            <h1 className="text-4xl font-black uppercase">{profile.username}</h1>
            <p className="text-xs text-slate-400 break-all">{profile.email}. Enlisted {new Date(profile.joined).toLocaleDateString()}</p>
            <div className="grid grid-cols-3 gap-2 mt-5 text-center">
              {[["Cards", cards.length], ["Quests solved", solved], ["Supreme", cards.filter((c) => tierOf(c) === "supreme").length]].map(([label, value]) => (
                <div key={label} className="bg-black/60 border border-slate-700 rounded-lg p-3"><p className="text-2xl font-black text-red-500">{value}</p><p className="text-[11px] uppercase text-slate-400">{label}</p></div>
              ))}
            </div>
          </div>
        </header>

        <section className="mt-5 rounded-xl border border-slate-700 bg-slate-950 p-5">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black uppercase">Agent dossier</h2>
            <button onClick={() => (editing ? save() : setEditing(true))} className="px-4 py-1.5 rounded bg-red-600 text-xs font-bold uppercase">{editing ? "Save" : "Edit"}</button>
          </div>
          <dl className="grid sm:grid-cols-2 gap-4 mt-4">
            {FIELDS.map(([key, label]) => (
              <div key={key} className="border-l-4 border-red-700 pl-3">
                <dt className="text-xs uppercase text-slate-500">{label}</dt>
                <dd>{editing
                  ? <input value={profile[key] || ""} maxLength={160} aria-label={label} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-base" />
                  : <span className="font-semibold">{profile[key] || "Not on file"}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <p role="status" className="text-sm text-amber-300 mt-3">{message}</p>
        </section>

        <section className="mt-5 grid md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-5">
            <h2 className="text-xl font-black uppercase">Marvel knowledge</h2>
            <p className="text-sm text-slate-400 mt-1">{xp} XP, {accuracy}% accuracy</p>
            {["Normal", "Gold", "Elite", "Supreme"].map((name, i) => {
              const row = stats.find((r) => r.difficulty === i + 1);
              return (
                <div key={name} className="mt-3 text-sm">
                  <div className="flex justify-between"><span>{name} questions</span><span>{row?.solved || 0} solved</span></div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600" style={{ width: `${row ? (row.solved / row.attempted) * 100 : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-5">
            <h2 className="text-xl font-black uppercase">Commendations</h2>
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-center">
              {badges.map(([name, earned]) => (
                <div key={name} className={`rounded-lg border p-3 ${earned ? "border-amber-400 bg-amber-950/60 text-amber-200" : "border-slate-800 text-slate-600"}`}>{name}</div>
              ))}
            </div>
            <p className="mt-4 text-sm">Strongest asset: <b className="text-red-400">{strongest ? `${strongest.name}, ${power(strongest)}%` : "none yet"}</b></p>
          </div>
        </section>

        <div className="grid grid-cols-4 gap-2 mt-5 text-center text-xs capitalize">
          {Object.keys(TIER_STYLE).map((t) => (
            <div key={t} className={`rounded-lg border-2 bg-slate-950 py-3 ${TIER_STYLE[t].replace("animate-pulse", "")}`}>
              <p className="text-xl font-black">{cards.filter((c) => tierOf(c) === t).length}</p>{t}
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-black uppercase my-5">My collection</h2>
        {!cards.length && <p className="text-slate-400">No cards yet. <Link href="/quest" className="underline">Start a quest</Link>.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {cards.map((c) => <FlipCard key={c.id} char={c} />)}
        </div>
      </div>
    </main>
  );
}
