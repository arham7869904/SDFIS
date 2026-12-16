# SDF IS Admin Panel — setup

## 1. Supabase database
Open your existing Supabase project → SQL Editor → New query. Paste the entire `supabase-setup.sql` file and click Run. It creates tables, row-level security policies and the public image bucket. **Never run untrusted SQL.**

## 2. Approve the first admin
In Supabase → Authentication → Users, create a user with a real email and strong password (or invite one and have them complete signup). Confirm the email if needed. Copy the user UUID from Authentication → Users, then in SQL Editor run:

```sql
insert into public.admin_users(user_id) values ('REPLACE-WITH-REAL-AUTH-USER-UUID');
```

Repeat for additional administrators. All approved admins have equal permissions. Do **not** enable open signup for admin access. The admin allowlist is enforced in the database, not just the browser.

## 3. Local preview
From the folder containing `index.html`, run `python -m http.server 8000`, then visit `http://localhost:8000/admin.html`. Avoid opening HTML as `file://`. The site requires internet to load Supabase JS.

## 4. Publish
Upload the entire website folder to any static hosting provider with HTTPS. In Supabase → Authentication → URL Configuration, set the Site URL and allowed redirect URLs to your deployed website URL. Do not expose a service-role or secret key in frontend files. The provided publishable key is expected to be public; RLS enforces security.

## 5. How editing works
Login at `/admin.html`, select a section, add/edit an entry, upload an image if needed, enable Published, and Save. The public site reads published data from Supabase. Existing hardcoded sections remain as fallback until dynamic entries are added. Some original page elements, particularly the standalone Raqsa page, are not yet fully editable through the CMS. This is an initial working foundation, not a fully visual page builder.

## Important limitations
- No Supabase project changes have been applied automatically; you must run the SQL and authorize admins.
- Gallery/events/news/team content is dynamically rendered where the existing layout provides a compatible container. Check the deployed site for design adjustments.
- The contact form accepts public submissions with basic length checks; enable CAPTCHA and server-side rate limiting before a public launch to prevent spam.
- `site_content` keys currently recognized: `hero_title`, `hero_subtitle`, `announcement`, `contact_email`, `instagram_url`, `telegram_url`, `linkedin_url`.
- The FAQ chatbot remains a demonstration and does not use live FAQ records yet.
- The original website's initial team entries and FAQ content remain in static HTML until you choose to migrate them.


## Admin login on main website (updated)

Open the public `index.html` through a local web server. Click **Admin Login** in the footer to open the popup. After a valid Supabase login and `admin_users` check, the user is sent to `admin.html`. The dashboard is hidden until the session and authorization check succeed. `admin.html` redirects signed-out users back to the website popup. The database RLS policies remain the actual security boundary.

Run `python -m http.server 8000` inside the `SDF-IS-Website` folder, then visit `http://localhost:8000/`. Avoid opening files using `file://`. The Supabase CDN requires internet access.
