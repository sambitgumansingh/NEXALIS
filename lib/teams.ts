"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export const STATS = ["intelligence", "strength", "speed", "durability", "energy_projection", "combat_skills"] as const;

export const power = (char: any) =>
  Math.round((STATS.reduce((sum, s) => sum + (char[s] || 1), 0) / 42) * 100);

export const teamPower = (members: any[]) =>
  members.length ? Math.round(members.reduce((sum, m) => sum + power(m), 0) / members.length) : 0;

export function useTeams() {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [t, links, chars] = await Promise.all([
        supabase.from("teams").select("*").not("slug", "is", null).order("name"),
        supabase.from("character_teams").select("*"),
        supabase.from("characters").select("*"),
      ]);
      const error = t.error || links.error || chars.error;
      if (error) console.error("Supabase Error:", error.message);

      const byId = new Map((chars.data || []).map((c) => [c.id, c]));
      setTeams(
        (t.data || []).map((team) => {
          const pick = (status: string) =>
            (links.data || [])
              .filter((l) => l.team_id === team.id && (l.status || "current") === status)
              .map((l) => byId.get(l.character_id))
              .filter(Boolean)
              .sort((a, b) => power(b) - power(a));
          return { ...team, current: pick("current"), former: pick("former") };
        })
      );
      setLoading(false);
    }
    loadData();
  }, []);

  return { teams, loading };
}
