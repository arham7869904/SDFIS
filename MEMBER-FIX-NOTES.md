# Active members preservation fix

This update preserves existing hardcoded core and active members and appends new published Supabase team members, avoiding duplicates by name. Active members are alphabetically sorted and the search includes newly added members.

## Important limitation
Existing members are still hardcoded in team-members.html and cannot be edited or deleted through Supabase admin until migrated into the database. This patch prevents disappearance but does not complete that migration. To manage ALL members from the dashboard, import the original member directory into Supabase and switch to a database-backed directory.

## Testing
Stop the local server (Ctrl+C), extract this ZIP to a new folder, start `python -m http.server 8000` inside SDF-IS-Website, then refresh the public team page with Ctrl+F5. Check original and new members, search, and both Core/Active groups.
