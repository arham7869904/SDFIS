SDF IS homepage two-card fix

The homepage now preserves the large purple SDF IS team link and smaller gold SDF IS President card. Previously live-content.js replaced these with Supabase leadership member cards. Team records still render on the dedicated team-members.html page and can be edited through the admin panel. No SQL migration or database changes are required.

Stop the old local Python server (Ctrl+C). Open this SDF-IS-Website folder in File Explorer, type cmd in the address bar, then run: py -m http.server 8000
Open http://127.0.0.1:8000/index.html and hard-refresh with Ctrl+F5.
