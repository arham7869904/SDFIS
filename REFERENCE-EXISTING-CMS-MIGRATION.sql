-- SAFE ADDITIVE MIGRATION. Run in Supabase SQL Editor (Database, not Logs).
-- Does not delete, replace, or overwrite existing member records or admins.
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS instagram_url text;
CREATE TABLE IF NOT EXISTS public.faculty_profiles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
 position text, bio text, image_url text, sort_order integer DEFAULT 0,
 published boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.faculty_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admin all" ON public.faculty_profiles;
CREATE POLICY "admin all" ON public.faculty_profiles FOR ALL TO authenticated USING ((select public.is_sdf_admin())) WITH CHECK ((select public.is_sdf_admin()));
DROP POLICY IF EXISTS "public published read" ON public.faculty_profiles;
CREATE POLICY "public published read" ON public.faculty_profiles FOR SELECT TO anon,authenticated USING (published=true);
-- Allow admin MP4/WEBM uploads in the existing site-media bucket.
UPDATE storage.buckets SET public=true, file_size_limit=47185920,
 allowed_mime_types=ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']
 WHERE id='site-media';
-- Default local media are already packaged with the website; these keys allow later replacements.
INSERT INTO public.site_content(key,value) VALUES
 ('hero_image_url',''),('team_video_url',''),('recruitment_form_url','')
 ON CONFLICT(key) DO NOTHING;
