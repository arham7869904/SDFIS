# SDF IS — Deployment and verification

## What is included
- New group photo at assets/hero-group-2026.jpg; short MP4 team banner at assets/team-background.mp4.
- About Us event-name-only cards with event description/poster/gallery modal.
- Updated About Us palette and card hover animations; balanced introduction.
- Medical observances in the calendar (purple) and SDF events (gold).
- Faculty admin editor, plus dedicated Photos, Video & Join Link admin editor.
- Existing member editor, Instagram, images, public listing and search code preserved.
- Existing event, gallery, news, FAQ and site-text admin editors preserved.

## REQUIRED Supabase setup
1. BACK UP your Supabase database before making schema changes.
2. Open Supabase > SQL Editor > New query (NOT Logs) and run FINAL-CMS-MIGRATION.sql.
3. Log in to admin.html and use Photos, Video & Join Link to set/re-upload hero photo, video and actual recruitment form URL if you wish to replace the packaged media.
4. Use Dean & Faculty to add approved names and photos. Publish only when ready.
5. Gallery photos: add one gallery record per photo, including the event name (e.g., Cultura) in title or description so it appears in the corresponding album. The website reads published gallery records.
6. Event posters: use Events & Calendar, upload image, set title/date/time, description, venue and registration URL, and publish.
7. Test member edits on a temporary record: name, photo, Instagram, save and verify on team-members.html. Never bulk delete existing members.
8. Test image/video uploads and permissions with a real approved admin account.

## Cloudflare
Deploy the CONTENTS of the SDF-IS-Website folder to your existing Cloudflare Pages project (not the ZIP root as a nested folder). Confirm index.html is at the deployment root. Your Supabase data persists separately; uploading static files does not import or overwrite it.

## Known limits / important checks
- No live Supabase or Cloudflare credentials were used. Production read/write and permissions need manual verification.
- Existing recruitment URL has not been provided. Set it in Photos, Video & Join Link.
- Actual event posters and dean/faculty details still need uploading.
- Medical awareness days are a curated set of global dates, not an exhaustive or jurisdiction-specific calendar.
- Gallery folders are category-based; a dedicated album/media relational CMS and video gallery would require a further database/UI upgrade.
- The existing website uses static and Supabase-rendered content together. Verify each field you want to edit through admin and public pages before declaring the whole site CMS-controlled.
