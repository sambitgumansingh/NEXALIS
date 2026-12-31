"use client";

import { useEffect, useState } from "react";
import { Zap, Sparkles } from "lucide-react";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFading(true), 3000);
    const done = setTimeout(onComplete, 3500);
    return () => {
      clearTimeout(timer);
      clearTimeout(done);
    };
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#030712] transition-opacity duration-500 ${fading ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
      <style>{`
        @keyframes splash-zoom { from { transform: scale(1.15); } to { transform: scale(1); } }
        @keyframes splash-letter { from { opacity: 0; transform: translateY(30px) scale(1.4); } }
        @keyframes splash-load { from { width: 0; } to { width: 100%; } }
      `}</style>

      <img src="/marvel.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 [animation:splash-zoom_3.5s_ease-out]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(127,29,29,0.45),rgba(3,7,18,0.85)_55%,#030712)]" />

      <div className="relative flex flex-col items-center text-center text-white px-4">
        <div className="relative w-24 h-24 flex items-center justify-center mb-7">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-400/70 animate-spin [animation-duration:8s]" />
          <div className="absolute -inset-3 rounded-full border border-transparent border-t-red-500 border-b-red-500 animate-spin [animation-duration:2s]" />
          <div className="w-16 h-16 rounded-full bg-slate-950 flex items-center justify-center shadow-[0_0_45px_rgba(239,68,68,0.8)]">
            <Zap className="w-8 h-8 text-amber-400 animate-pulse" />
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-500/40 bg-black/60 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-bold text-amber-300">Omniversal Intelligence System</span>
        </div>

        <div aria-label="NEXALIS" className="flex text-6xl sm:text-9xl font-black uppercase leading-none drop-shadow-[0_10px_30px_rgba(239,68,68,0.6)]">
          {"NEXALIS".split("").map((letter, i) => (
            <span key={i} aria-hidden className="bg-gradient-to-b from-amber-100 via-amber-400 to-red-600 bg-clip-text text-transparent"
              style={{ animation: `splash-letter 0.5s ease-out ${i * 0.1}s backwards` }}>
              {letter}
            </span>
          ))}
        </div>

        <p className="mt-4 text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-slate-300">
          TVA Sector 616 // Initializing Timeline Codices
        </p>

        <div className="w-64 h-1 mt-8 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-red-600 via-amber-400 to-amber-100 [animation:splash-load_3s_ease-in-out_forwards]" />
        </div>
      </div>
    </div>
  );
}