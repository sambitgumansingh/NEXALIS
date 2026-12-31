"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { STATS } from "@/lib/teams";

export const TIER_STYLE: Record<string, string> = {
  normal: "border-slate-400", gold: "border-yellow-400 shadow-[0_0_20px_#facc15]",
  elite: "border-purple-500 shadow-[0_0_25px_#a855f7]", supreme: "border-red-500 shadow-[0_0_35px_#ef4444] animate-pulse",
};

export const tierOf = (char: any) => {
  const s = STATS.reduce((sum, k) => sum + (char[k] || 0), 0);
  return s >= 34 ? "supreme" : s >= 29 ? "elite" : s >= 23 ? "gold" : "normal";
};

let cache: Promise<any> | null = null; // one request shared by all cards
export const refreshCards = () => { cache = null; };

export function useCollection() {
  const [owned, setOwned] = useState<Record<string, number> | null>(null); // null while loading
  useEffect(() => {
    cache ??= Promise.resolve(supabase.from("user_cards").select("*"));
    cache.then(({ data }) => setOwned(Object.fromEntries((data || []).map((c: any) => [c.character_id, c.copies]))));
  }, []);
  return owned;
}

// Is the visitor logged in? (ready is false while checking)
export function useSession() {
  const [state, setState] = useState({ ready: false, loggedIn: false });
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setState({ ready: true, loggedIn: !!data.session }));
  }, []);
  return state;
}
