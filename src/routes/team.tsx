import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminGate, type TeamRole } from "@/components/admin/AdminGate";
import { AdminNav } from "@/components/admin/AdminNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Team — CLUTCH Admin" },
      { name: "description", content: "Manage who can use the CLUTCH admin." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Team — CLUTCH Admin" },
      { property: "og:description", content: "Manage who can use the CLUTCH admin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AdminGate>{(s, role) => <Team role={role} myEmail={s.user.email ?? ""} />}</AdminGate>,
});

function Team({ role, myEmail }: { role: TeamRole; myEmail: string }) {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<TeamRole>("staff");
  const { data: team = [] } = useQuery({
    queryKey: ["team"],
    enabled: role === "admin",
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_team");
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["team"] });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.rpc("add_team_member", { _email: email, _role: newRole });
    if (error) { toast.error(error.message); return; }
    toast.success("Added. They can now create an account with that email.");
    setEmail("");
    await refresh();
  };
  const change = async (em: string, r: TeamRole) => {
    const { error } = await supabase.rpc("add_team_member", { _email: em, _role: r });
    if (error) { toast.error(error.message); return; }
    await refresh();
  };
  const remove = async (em: string) => {
    if (!confirm(`Remove ${em} from the team?`)) return;
    const { error } = await supabase.rpc("remove_team_member", { _email: em });
    if (error) { toast.error(error.message); return; }
    await refresh();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <AdminNav role={role} />
        <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>Sign out</Button>
      </header>
      <main className="mx-auto max-w-2xl space-y-8 p-6">
        {role !== "admin" ? <p className="text-muted-foreground">Only owners can manage the team.</p> : (
          <>
            <div>
              <h1 className="text-2xl font-black">Team</h1>
              <p className="mt-1 text-sm text-muted-foreground"><b>Owner</b>: everything, including this page. <b>Worker</b>: edit the website and use the design studio.</p>
            </div>
            <form onSubmit={add} className="flex flex-wrap gap-2">
              <Input aria-label="Email" type="email" required placeholder="worker@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 flex-1" />
              <select aria-label="Role" value={newRole} onChange={(e) => setNewRole(e.target.value as TeamRole)} className="h-9 rounded-md border border-input bg-background px-2 text-sm">
                <option value="staff">Worker</option><option value="admin">Owner</option>
              </select>
              <Button type="submit">Add</Button>
            </form>
            <ul className="divide-y divide-border rounded-xl border border-border">
              {team.map((m) => (
                <li key={m.email} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.email}</p>
                    <p className="text-xs text-muted-foreground">{m.joined ? "Has an account" : "Waiting for them to create an account"}</p>
                  </div>
                  <select aria-label={`Role for ${m.email}`} disabled={m.email === myEmail} value={m.role} onChange={(e) => change(m.email, e.target.value as TeamRole)} className="h-8 rounded-md border border-input bg-background px-2 text-sm">
                    <option value="staff">Worker</option><option value="admin">Owner</option>
                  </select>
                  <button aria-label={`Remove ${m.email}`} disabled={m.email === myEmail} onClick={() => remove(m.email)} className="text-muted-foreground hover:text-destructive disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">Workers go to /admin, tap "Create one", and sign up with the email you added here.</p>
          </>
        )}
      </main>
    </div>
  );
}
