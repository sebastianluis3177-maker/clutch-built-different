import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type State = "loading" | "signedOut" | "notAdmin" | "admin";
export type TeamRole = "admin" | "staff";

export function AdminGate({ children }: { children: (session: Session, role: TeamRole) => ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [state, setState] = useState<State>("loading");
  const [role, setRole] = useState<TeamRole>("staff");

  useEffect(() => {
    const check = async (s: Session | null) => {
      setSession(s);
      if (!s) return setState("signedOut");
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", s.user.id);
      const roles = (data ?? []).map((r) => r.role);
      if (roles.includes("admin")) setRole("admin");
      else if (roles.includes("staff")) setRole("staff");
      else return setState("notAdmin");
      setState("admin");
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { void check(s); });
    supabase.auth.getSession().then(({ data }) => check(data.session));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (state === "loading") return <Shell><p className="text-muted-foreground">Loading…</p></Shell>;
  if (state === "signedOut") return <Shell><SignIn /></Shell>;
  if (state === "notAdmin" || !session)
    return (
      <Shell>
        <h1 className="text-2xl font-black">Team only</h1>
        <p className="mt-2 text-muted-foreground">This account isn't on the team yet. Ask an owner to add your email in Team, then sign out and back in.</p>
        <Button className="mt-4" variant="outline" onClick={() => supabase.auth.signOut()}>Sign out</Button>
      </Shell>
    );
  return <>{children(session, role)}</>;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6">{children}<Link to="/" className="mt-6 block text-xs text-muted-foreground">← Back to site</Link></div>
    </div>
  );
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-black">{mode === "in" ? "Team sign in" : "Create account"}</h1>
      {mode === "up" && <p className="text-xs text-muted-foreground">The very first account becomes the owner. Workers: an owner must add your email in Team first.</p>}
      <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="space-y-1.5"><Label htmlFor="pw">Password</Label><Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {msg && <p className="text-sm text-accent">{msg}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</Button>
      <button type="button" className="text-xs text-muted-foreground underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "No account yet? Create one" : "Have an account? Sign in"}
      </button>
    </form>
  );
}
