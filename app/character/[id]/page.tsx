import { supabase } from "@/lib/supabaseClient";
import { notFound } from "next/navigation";
import CharacterDossierView from "@/components/CharacterDossierView";

export const revalidate = 0;

export default async function CharacterRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: hero, error } = await supabase
    .from("characters")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !hero) {
    notFound();
  }

  return <CharacterDossierView hero={hero} />;
}