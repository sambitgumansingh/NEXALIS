import { supabase } from "@/lib/supabaseClient";
import { notFound } from "next/navigation";
import CharacterDossierView from "@/components/CharacterDossierView";

export const dynamic = "force-dynamic";

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: hero, error } = await supabase.from("characters").select("*").eq("id", id).single();
  if (error) console.error("Supabase Error:", error.message);
  if (!hero) notFound();
  return <CharacterDossierView hero={hero} />;
}
