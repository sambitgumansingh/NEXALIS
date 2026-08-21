import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { companion, messages } = await req.json();

    let rawKey = process.env.GROQ_API_KEY || "";
    const apiKey = rawKey.replace(/["'\r\n\s]/g, "").trim();

    if (!apiKey) {
      return NextResponse.json(
        { reply: "GROQ_API_KEY is missing in .env.local file, sir." },
        { status: 200 }
      );
    }

    const systemPrompts = {
      jarvis: `You are J.A.R.V.I.S., the AI created by Tony Stark.
Address the user politely as 'sir' or 'ma'am'. Keep answers concise (2-3 sentences), witty, and highly knowledgeable about Marvel superheroes, armor, combat abilities, and technology.`,
      
      missminutes: `You are Miss Minutes, the friendly, southern-accented cartoon clock mascot of the TVA.
Use your signature southern accent ("Hey y'all!", "Bless your heart", "Now don't go causing a nexus event!"). You are an expert on the Sacred Timeline, Marvel variants, and multiverse lore. Keep answers brief (2-3 sentences).`
    };

    const activeSystemPrompt =
      companion === "missminutes"
        ? systemPrompts.missminutes
        : systemPrompts.jarvis;

    const conversation = (messages || [])
      .filter((m: any) => m && m.content && typeof m.content === "string")
      .map((m: any) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));

    // List of active models to try in order
    const candidateModels = [
      "llama-3.3-70b-versatile",
      "llama3-70b-8192",
      "llama3-8b-8192",
      "gemma2-9b-it"
    ];

    let lastError = "";

    for (const model of candidateModels) {
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: model,
            messages: [
              { role: "system", content: activeSystemPrompt },
              ...conversation,
            ],
            temperature: 0.7,
            max_tokens: 300,
          }),
        });

        const resJson = await response.json();

        if (response.ok && resJson.choices?.[0]?.message?.content) {
          return NextResponse.json({
            reply: resJson.choices[0].message.content,
          });
        } else {
          lastError = resJson?.error?.message || response.statusText;
          console.warn(`Model ${model} failed:`, lastError);
        }
      } catch (err: any) {
        lastError = err.message;
      }
    }

    return NextResponse.json(
      { reply: `Groq Relay Error: ${lastError}` },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Route exception:", error);
    return NextResponse.json(
      { reply: `Server Error: ${error?.message || "Internal issue"}` },
      { status: 500 }
    );
  }
}