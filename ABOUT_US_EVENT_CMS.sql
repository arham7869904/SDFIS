-- Run once in Supabase SQL Editor. Existing tables and members are preserved.
BEGIN;
CREATE TABLE IF NOT EXISTS public.sdf_event_types (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text NOT NULL UNIQUE,
 title text NOT NULL,
 subtitle text DEFAULT '',
 description text DEFAULT '',
 poster_url text,
 gallery_url text,
 theme_color text DEFAULT '#48246c',
 text_color text DEFAULT '#ffffff',
 hover_color text DEFAULT '#603589',
 sort_order integer DEFAULT 0,
 published boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS subtitle text DEFAULT '';
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS description text DEFAULT '';
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS poster_url text;
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS gallery_url text;
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS theme_color text DEFAULT '#48246c';
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS text_color text DEFAULT '#ffffff';
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS hover_color text DEFAULT '#603589';
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS published boolean DEFAULT true;
ALTER TABLE public.sdf_event_types ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
INSERT INTO public.sdf_event_types (slug,title,description,theme_color,text_color,hover_color,sort_order) VALUES
('cultura','Cultura','A cultural festival celebrating traditions and food from different nations.','#48246c','#ffffff','#603589',1),
('ramadan-distribution','Ramadan Distribution','An initiative providing essential food packages and necessities to students and families during Ramadan.','#f0d58a','#29133f','#e8c86f',2),
('medcon','MEDCON','Hands-on medical workshops in suturing, ECG, internal medicine, CPR, IV procedures, injections and venipuncture.','#ddc9ed','#29133f','#d1b4e8',3),
('ignis','IGNIS','A sports championship featuring basketball, football, volleyball, chess and badminton.','#6b4388','#ffffff','#805aa0',4),
('convocation-ceremony','Convocation Ceremony','A formal celebration recognizing graduating students and their achievements.','#e9c1d6','#29133f','#dfafcb',5),
('induction-orientation','Induction & Orientation','A welcoming event introducing freshers to the university and its student organizations.','#302049','#ffffff','#50336b',6)
ON CONFLICT (slug) DO NOTHING;
ALTER TABLE public.sdf_event_types ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sdf_event_types_public_read ON public.sdf_event_types;
CREATE POLICY sdf_event_types_public_read ON public.sdf_event_types FOR SELECT TO anon,authenticated USING (published=true);
DROP POLICY IF EXISTS sdf_event_types_admin_manage ON public.sdf_event_types;
CREATE POLICY sdf_event_types_admin_manage ON public.sdf_event_types FOR ALL TO authenticated USING ((SELECT public.is_sdf_admin())) WITH CHECK ((SELECT public.is_sdf_admin()));
GRANT SELECT ON public.sdf_event_types TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.sdf_event_types TO authenticated;
COMMIT;
SELECT slug,title,theme_color,text_color FROM public.sdf_event_types ORDER BY sort_order;
