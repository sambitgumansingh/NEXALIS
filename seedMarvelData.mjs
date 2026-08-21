import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seedDatabase() {
  console.log("Fetching Superhero/Marvel dataset...");

  try {
    // Fetches the standardized Kaggle/Superhero-API raw JSON dataset
    const response = await fetch(
      "https://akabab.github.io/superhero-api/api/all.json"
    );
    const heroes = await response.json();

    console.log(`Found ${heroes.length} characters in dataset!`);

    // Filter for Marvel Comics or convert all
    const marvelHeroes = heroes.filter(
      (h) =>
        h.biography?.publisher === "Marvel Comics" ||
        !h.biography?.publisher
    );

    console.log(`Processing ${marvelHeroes.length} Marvel characters...`);

    // Convert stats from 0-100 scale to Marvel Official 1-7 scale
    const normalizeStat = (val) => {
      const num = Number(val);
      if (isNaN(num) || num <= 0) return 1;
      return Math.min(7, Math.max(1, Math.ceil((num / 100) * 7)));
    };

    const determineCategory = (hero) => {
      const alignment = hero.biography?.alignment;
      const race = (hero.appearance?.race || "").toLowerCase();

      if (race.includes("eternal") || race.includes("celestial")) return "Eternal";
      if (race.includes("god") || race.includes("asgardian") || race.includes("cosmic")) return "Cosmic God";
      if (alignment === "bad") return "Villain";
      return "Hero";
    };

    const formattedCharacters = marvelHeroes.map((h) => ({
      name: h.name,
      alias: h.biography?.fullName || h.biography?.alterEgos || h.name,
      category: determineCategory(h),
      species: h.appearance?.race || "Human / Enhanced",
      intelligence: normalizeStat(h.powerstats?.intelligence),
      strength: normalizeStat(h.powerstats?.strength),
      speed: normalizeStat(h.powerstats?.speed),
      durability: normalizeStat(h.powerstats?.durability),
      energy_projection: normalizeStat(h.powerstats?.power),
      combat_skills: normalizeStat(h.powerstats?.combat),
      bio: `First appearance: ${h.biography?.firstAppearance || "Unknown"}. Place of birth: ${h.biography?.placeOfBirth || "Classified"}. Group affiliation: ${h.connections?.groupAffiliation || "Independent"}.`,
      image_url: h.images?.lg || h.images?.md || ""
    }));

    // Batch insert in chunks of 50 to avoid Supabase request limits
    const CHUNK_SIZE = 50;
    for (let i = 0; i < formattedCharacters.length; i += CHUNK_SIZE) {
      const chunk = formattedCharacters.slice(i, i + CHUNK_SIZE);
      const { error } = await supabase.from("characters").insert(chunk);

      if (error) {
        console.error(`Error inserting batch ${i / CHUNK_SIZE + 1}:`, error.message);
      } else {
        console.log(`Inserted characters ${i + 1} - ${Math.min(i + CHUNK_SIZE, formattedCharacters.length)}`);
      }
    }

    console.log("All Marvel characters successfully loaded into Supabase!");
  } catch (err) {
    console.error("Seeding failed:", err.message);
  }
}

seedDatabase();