"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { refreshCards } from "@/lib/cards";

export default function AuthPage() {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  const submit = async () => {
    setMessage("Please wait...");
    const { email, password, username } = form;
    const { data, error } = register
      ? await supabase.auth.signUp({ email, password, options: { data: { username } } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) return setMessage(error.message);
    if (!data.session) return setMessage("Check your email to confirm your account.");
    refreshCards();
    router.push("/profile");
  };

  const toggleSound = () => {
    setMuted(!muted);
    video.current?.play();
  };

  return (
    <main className="relative min-h-screen text-white">
      <video ref={video} autoPlay loop muted={muted} playsInline className="fixed inset-0 w-full h-full object-cover object-top bg-black">
        <source src="/auth-phone.mp4" media="(max-width: 640px)" />
        <source src="/auth.mp4" />
      </video>
      <div className="fixed inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <button onClick={toggleSound} className="fixed top-3 right-3 z-10 text-xs bg-black/70 px-3 py-1.5 rounded-full">
        {muted ? "Sound on" : "Sound off"}
      </button>

      <div className="relative min-h-screen flex flex-col justify-end lg:justify-center lg:items-end px-4 lg:px-16 py-6 pb-28">
        <div className="w-full max-w-sm mx-auto bg-black/65 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 space-y-3">
          <Link href="/" className="text-xs text-slate-400">Back to home</Link>
          <h1 className="text-3xl font-black uppercase">{register ? "Join Nexalis" : "Welcome back"}</h1>
          <p className="text-sm text-slate-300">{register ? "Your agent file opens the moment you enlist." : "Agent, your vault is waiting."}</p>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            {[["Solve", "riddles"], ["Collect", "4 card tiers"], ["Unlock", "hero dossiers"]].map(([a, b]) => (
              <div key={a} className="rounded-lg border border-red-600/60 bg-red-950/50 py-2"><b className="block text-sm uppercase text-amber-300">{a}</b>{b}</div>
            ))}
          </div>
          {(["username", "email", "password"] as const).filter((k) => register || k !== "username").map((k) => (
            <input key={k} type={k === "username" ? "text" : k} placeholder={k} aria-label={k} value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-base" />
          ))}
          <button onClick={submit} className="w-full py-3 rounded-lg bg-red-600 font-bold uppercase">{register ? "Register" : "Log in"}</button>
          <p role="status" className="text-sm text-amber-300">{message}</p>
          <button onClick={() => setRegister(!register)} className="text-sm underline">{register ? "I have an account" : "Create an account"}</button>
        </div>
      </div>
    </main>
  );
}
