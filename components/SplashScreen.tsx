"use client";

import { useEffect, useState } from "react";
import { Zap, Sparkles } from "lucide-react";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // 1. Show splash for 3 seconds
    const timer = setTimeout(() => {
      setFading(true); // Start smooth fade-out animation
      // 2. Remove splash from DOM after fade finishes (500ms)
      setTimeout(() => {
        onComplete();
      }, 500);
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#030712",
        transition: "opacity 0.5s ease-out",
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? "none" : "auto",
      }}
    >
      {/* Background Marvel Universe Wallpaper */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src="/marvel.jpg"
          alt="The Marvel Universe"
          className="w-full h-full object-cover object-center opacity-30 filter contrast-125 brightness-90 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/60 to-[#030712]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/20 rounded-full blur-[150px]" />
      </div>

      {/* Center Branding Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-3xl">
        
        {/* Glowing Reactor Icon */}
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 via-amber-500 to-rose-700 p-0.5 shadow-[0_0_40px_rgba(239,68,68,0.8)] flex items-center justify-center mb-6">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Zap className="w-10 h-10 text-amber-400 animate-pulse" />
          </div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-500/40 bg-black/60 backdrop-blur-md mb-4 shadow-xl">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-[11px] font-mono uppercase tracking-[0.3em] font-bold text-amber-300">
            Omniversal Intelligence System
          </span>
        </div>

        {/* Title */}
        <h1 className="text-7xl sm:text-9xl font-black uppercase tracking-tight leading-none drop-shadow-[0_15px_50px_rgba(239,68,68,0.6)]">
          <span className="bg-gradient-to-r from-red-500 via-amber-300 to-red-500 bg-clip-text text-transparent">
            NEXALIS
          </span>
        </h1>

        <p className="text-xs sm:text-sm font-mono tracking-[0.25em] uppercase text-slate-300 mt-4 max-w-lg">
          TVA Sector 616 // Initializing Timeline Codices
        </p>

        {/* Loading Bar */}
        <div className="w-56 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-8 border border-slate-700/50">
          <div className="h-full w-full bg-gradient-to-r from-red-500 via-amber-400 to-red-500 animate-pulse" />
        </div>
      </div>
    </div>
  );
}