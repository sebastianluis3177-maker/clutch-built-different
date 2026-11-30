<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- All public site copy/settings live in one `site_content` row (id `main`, jsonb) typed by `SiteContent` in src/lib/site-content.ts; saved data is merged over `defaultContent`, so add new editable fields there with a default. Why: the admin editor renders fields generically from that shape.
- Team roles in `user_roles`: `admin` (owner, manages team) and `staff` (worker: edit site + studio). First account ever gets admin via trigger; later signups get the role from `team_invites` by email. Team managed only through security-definer RPCs add_team_member/remove_team_member/list_team. Why: owner-only control with no hardcoded emails.
- Public storage buckets are blocked in this workspace; uploaded photos are compressed to data URLs in the browser (src/lib/image.ts) and stored inside content/design JSON.
- Design studio designs live in `designs` (admin-only RLS); garment shapes and presets in src/lib/garments.ts.
