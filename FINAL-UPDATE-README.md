# SDF IS consolidated update — deployment notes

This ZIP is an updated copy of the supplied website, not a live Cloudflare deployment.

Implemented: homepage signature removal, expanded intro, 60/40 team cards with faculty placeholder, gallery category labels and event folders, About Us event modals with poster/gallery hooks, upcoming-event data binding, member list/search/image/Instagram sync from published Supabase rows, contact social icons, sports link removal, and repeated Join banner removal.

**Assets still required:** the replacement homepage group photo was shown in chat but was not present as a separate image file in the uploaded ZIP. Add it as `assets/new-team-photo.jpg` and change the `.hero-cinematic-image` CSS background URL in `hero-cinematic.css`. The requested team-page background video was not supplied. Event posters must be uploaded in the existing admin events editor.

**Recruitment link:** set `window.SDF_RECRUITMENT_FORM_URL = "https://...";` before `sdf-upgrade.js` runs in index.html. Until configured, the Join button displays a clear notice instead of pointing to a fake form.

**Faculty profiles:** the Dean & Faculty modal is prepared but remains a placeholder until faculty details are supplied.

**Supabase:** no destructive SQL migrations were run. Existing member rows and authentication are untouched. Admin member images and Instagram links use the existing `team_members` fields and `site-media` bucket. Ensure Supabase RLS allows public read of published rows and admin updates.

**Important:** These changes have been syntax-checked but not end-to-end tested against your live Supabase/Cloudflare accounts. Deploy first to a Cloudflare preview deployment and verify member editing, photo uploads, published events, gallery navigation and mobile layouts.
