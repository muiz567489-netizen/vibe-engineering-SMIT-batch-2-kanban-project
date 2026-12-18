"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { KanbanBoard } from "./KanbanBoard";

export function AuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => subscription.unsubscribe();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(""); setNotice("");
    const result = mode === "signin"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    if (result.error) setError(result.error.message);
    else if (mode === "signup" && !result.data.session) setNotice("Check your email to confirm your account, then sign in.");
    setBusy(false);
  }

  if (!ready) return <div className="grid min-h-screen place-items-center text-sm text-[var(--text-secondary)]">Loading your workspace…</div>;
  if (!supabase) return <div className="grid min-h-screen place-items-center p-6 text-center"><div><h1 className="text-xl font-bold">Supabase setup needed</h1><p className="mt-2 text-sm text-[var(--text-secondary)]">Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to frontend/.env.local, then restart the app.</p></div></div>;
  if (session) return <KanbanBoard userEmail={session.user.email ?? ""} onSignOut={() => supabase!.auth.signOut()} />;

  return <main className="grid min-h-screen place-items-center p-6"><section className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 shadow-lg">
    <div className="mb-7"><p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">STRATA WORKSPACE</p><h1 className="mt-2 text-2xl font-bold tracking-tight">{mode === "signin" ? "Welcome back" : "Create your account"}</h1><p className="mt-2 text-sm text-[var(--text-secondary)]">Sign in to access your saved board.</p></div>
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium">Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 outline-none focus:border-indigo-500" /></label>
      <label className="block text-sm font-medium">Password<input required type="password" minLength={6} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 outline-none focus:border-indigo-500" /></label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}{notice && <p role="status" className="text-sm text-teal-700">{notice}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
    </form>
    <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setNotice(""); }} className="mt-5 w-full text-sm text-[var(--text-secondary)] hover:text-indigo-600">{mode === "signin" ? "New here? Create an account" : "Already registered? Sign in"}</button>
  </section></main>;
}
