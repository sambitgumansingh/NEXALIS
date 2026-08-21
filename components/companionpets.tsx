"use client";

import { useState, useEffect } from "react";
import { X, Send, Bot, Clock, Sparkles } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function CompanionPets() {
  const [activeCompanion, setActiveCompanion] = useState<"jarvis" | "missminutes" | null>(null);
  
  // Independent chat histories for each AI
  const [jarvisMessages, setJarvisMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Greetings, sir. J.A.R.V.I.S. online. All armor diagnostics and tactical databases are at your disposal.",
    },
  ]);

  const [missMinutesMessages, setMissMinutesMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hey y'all! Miss Minutes here! Need some help navigating the Sacred Timeline or looking up a variant?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Miss Minutes Dynamic Facing Direction State
  const [facingLeft, setFacingLeft] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (activeCompanion !== null) return;
      const mmX = window.innerWidth - 80;
      if (e.clientX < mmX) {
        setFacingLeft(true);
      } else {
        setFacingLeft(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [activeCompanion]);

  // Current active conversation
  const currentMessages = activeCompanion === "jarvis" ? jarvisMessages : missMinutesMessages;

  const handleSend = async () => {
    if (!input.trim() || loading || !activeCompanion) return;
    const userMsg = input.trim();
    setInput("");

    const newHistory = [...currentMessages, { role: "user" as const, content: userMsg }];

    if (activeCompanion === "jarvis") {
      setJarvisMessages(newHistory);
    } else {
      setMissMinutesMessages(newHistory);
    }

    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companion: activeCompanion,
          messages: newHistory,
        }),
      });

      const data = await res.json();
      const assistantReply = data.reply || "Transmission failed.";

      if (activeCompanion === "jarvis") {
        setJarvisMessages((prev) => [...prev, { role: "assistant", content: assistantReply }]);
      } else {
        setMissMinutesMessages((prev) => [...prev, { role: "assistant", content: assistantReply }]);
      }
    } catch (err) {
      const errorReply =
        activeCompanion === "jarvis"
          ? "Diagnostics indicate an internal relay error, sir."
          : "Well bless my soul, that transmission got scrambled!";

      if (activeCompanion === "jarvis") {
        setJarvisMessages((prev) => [...prev, { role: "assistant", content: errorReply }]);
      } else {
        setMissMinutesMessages((prev) => [...prev, { role: "assistant", content: errorReply }]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 1. FLOATING J.A.R.V.I.S. (Bottom-Left) */}
      <div className="fixed bottom-6 left-6 z-40 flex flex-col items-center">
        <button
          onClick={() => setActiveCompanion("jarvis")}
          className="group relative w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
          title="Activate J.A.R.V.I.S."
        >
          <div className="absolute inset-0 rounded-full bg-cyan-500/25 blur-xl animate-pulse" />

          <div
            className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/60 animate-spin"
            style={{ animationDuration: "10s" }}
          />
          <div
            className="absolute -inset-1.5 rounded-full border border-cyan-500/30 animate-spin"
            style={{ animationDuration: "18s", animationDirection: "reverse" }}
          />

          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-cyan-400 bg-black shadow-[0_0_25px_rgba(6,182,212,0.8)]">
            <img
              src="/jarvis.jpg"
              alt="J.A.R.V.I.S."
              className="w-full h-full object-cover animate-[spin_25s_linear_infinite]"
            />
            <div className="absolute inset-0 bg-cyan-500/10 mix-blend-screen" />
          </div>

          <span className="absolute -bottom-5 text-[9px] font-mono font-bold tracking-[0.2em] text-cyan-300 bg-black/80 px-2 py-0.5 rounded border border-cyan-500/40 backdrop-blur-md">
            J.A.R.V.I.S.
          </span>
        </button>
      </div>

      {/* 2. ANIMATED MISS MINUTES (Bottom-Right) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center">
        <button
          onClick={() => setActiveCompanion("missminutes")}
          className="group relative flex flex-col items-center transition-all duration-200 hover:scale-110 active:scale-95"
          title="Miss Minutes (Click to chat!)"
        >
          <div className="absolute -inset-3 bg-amber-500/30 rounded-full blur-2xl animate-pulse pointer-events-none" />

          <div
            className={`relative w-20 h-24 sm:w-24 sm:h-28 flex items-center justify-center transition-transform duration-300 ${
              facingLeft ? "scale-x-[-1]" : ""
            }`}
          >
            <img
              src="/miss-minutes.gif"
              alt="Miss Minutes AI"
              className="w-full h-full object-contain pointer-events-none drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]"
            />
          </div>

          <div className="text-center mt-1">
            <span className="text-[9px] font-mono font-bold tracking-widest text-amber-300 bg-black/80 px-2.5 py-0.5 rounded-full border border-amber-500/40 backdrop-blur-md shadow-lg">
              MISS MINUTES
            </span>
          </div>
        </button>
      </div>

      {/* 3. AI CHAT MODAL */}
      {activeCompanion && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[500px] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div
              className={`p-4 flex items-center justify-between border-b ${
                activeCompanion === "jarvis"
                  ? "bg-cyan-950/40 border-cyan-500/30"
                  : "bg-amber-950/40 border-amber-500/30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    activeCompanion === "jarvis"
                      ? "bg-cyan-900/60 border border-cyan-400 text-cyan-300"
                      : "bg-amber-900/60 border border-amber-400 text-amber-300"
                  }`}
                >
                  {activeCompanion === "jarvis" ? <Bot className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    {activeCompanion === "jarvis" ? "J.A.R.V.I.S. Interface" : "Miss Minutes (TVA AI)"}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400" /> Powered by Groq AI
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveCompanion(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white bg-slate-900 border border-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-sm">
              {currentMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-red-600 text-white rounded-br-none"
                        : activeCompanion === "jarvis"
                        ? "bg-cyan-950/60 border border-cyan-800/60 text-cyan-100 rounded-bl-none"
                        : "bg-amber-950/60 border border-amber-800/60 text-amber-100 rounded-bl-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900 rounded-2xl px-4 py-2 text-xs font-mono text-slate-400 animate-pulse">
                    Computing response...
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-3 border-t border-slate-800 bg-slate-900/60 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder={
                  activeCompanion === "jarvis"
                    ? "Ask J.A.R.V.I.S. about any hero or armor..."
                    : "Ask Miss Minutes about the timeline..."
                }
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/80"
              />
              <button
                onClick={handleSend}
                disabled={loading}
                className="p-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white hover:opacity-90 transition-opacity"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}