import { Link } from "@tanstack/react-router";
import type { TeamRole } from "./AdminGate";

const cls = "rounded-md px-3 py-1.5 hover:bg-secondary";
const active = { className: "rounded-md bg-secondary px-3 py-1.5 font-semibold" };

export function AdminNav({ role }: { role: TeamRole }) {
  return (
    <div className="flex items-center gap-4">
      <span className="font-display text-lg font-black">CLUTCH Admin</span>
      <nav className="flex gap-1 text-sm">
        <Link to="/dashboard" className={cls} activeProps={active}>Dashboard</Link>
        <Link to="/admin" className={cls} activeProps={active}>Website editor</Link>
        <Link to="/studio" className={cls} activeProps={active}>Design studio</Link>
        {role === "admin" && <Link to="/team" className={cls} activeProps={active}>Team</Link>}
      </nav>
    </div>
  );
}
