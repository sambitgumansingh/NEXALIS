const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = "https://fuoztevcswwlklzjgba.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1b3p0ZXZ2Y3N3d2xrbHpqZ2JhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1MzU0ODgsImV4cCI6MjEwMjExMTQ4OH0.yrfIQHJwgeXfFUx1xuJ45Jr3WQ4Wb-7n3yi1VH9XMS4";

console.log("Testing Supabase Connection...");
console.log("URL:", supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

async function test() {
  try {
    console.log("Attempting to fetch from 'characters' table...");
    const { data, error } = await supabase
      .from("characters")
      .select("*")
      .limit(1);

    if (error) {
      console.error("Supabase Error:", error);
    } else {
      console.log("Success! Got data:", data);
    }
  } catch (err) {
    console.error("Exception:", err);
    console.error("Error Message:", err.message);
    console.error("Error Cause:", err.cause);
  }
}

test();
