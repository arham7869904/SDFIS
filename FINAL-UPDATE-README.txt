SDF IS final website update

Changes: animated SDF flag video on homepage (local MP4), official logo fallback, readable purple overlay, A stage for every story heading, Join SDF IS navigation button wired to recruitment form URL in admin settings. Existing About Us event contrast, CMS and other site pages retained.

DEPLOY: Upload the CONTENTS of SDF-IS-Website to your Cloudflare Pages site, preserving directory structure. No new SQL required for these front-end changes.

JOIN FORM: In admin, select Photos, Video & Join Link > Join SDF form link. Paste your published HTTPS form URL and Save & Publish. The top navigation Join SDF IS button will open it. If your form is hosted on this site instead, add an element with id=join-sdf-form.

NOTE: Supabase credentials/configuration and published CMS content must remain correctly configured; a ZIP alone cannot verify live database permissions.
