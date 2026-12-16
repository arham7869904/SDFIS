SDF IS ABOUT US EVENT CARDS UPDATE

1. Upload this complete website folder to your existing hosting service.
2. Run ABOUT_US_EVENT_CMS.sql once in Supabase SQL Editor (do not replace old tables).
3. Open admin.html and choose "About Us · Event Cards & Posters". Edit titles, descriptions, colors, poster URLs, and gallery links.
4. Upload poster images to the existing site-media Supabase Storage bucket through the file input, then click Save changes.
5. Open about-us.html and hard refresh.

Existing 68 members and other CMS records are not modified by this SQL.
Note: This requires the existing public.is_sdf_admin() authorization function and storage policies. If your existing function is named differently, adjust the policy accordingly.
