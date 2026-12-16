FIX: The previous upgrade included sdf-calendar.js, sdf-calendar.css and sdf-text.js but did not load them in index.html, and still showed the disabled Coming soon calendar placeholder. This package adds the actual calendar markup and loads both scripts. No additional SQL or admin UID insert is required if your migration already succeeded.

To test: stop the old local server (Ctrl+C), start py -m http.server 8000 in THIS SDF-IS-Website folder, open http://127.0.0.1:8000/index.html and hard refresh Ctrl+F5. Calendar should display under Events. Edit existing text under Website Text & Settings in admin. Test event publishing with a future date and Published checked. If data fails to load, check browser console and Supabase policies.

NOTE: This fixes the missing calendar and existing text loading. It does not turn every hard-coded image or CSS property into an editable field. Do not delete your old working folder or Supabase data.
