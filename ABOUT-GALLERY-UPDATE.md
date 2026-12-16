# SDF IS About / Gallery / Team update

- Homepage introductory heading now reads “by the students.”
- The three value tiles are replaced by a single About Us card opening about-us.html.
- About Us page includes the supplied history, motive, societies, structure, events and recruitment information, edited for clarity.
- Gallery tiles open a modal. Published Supabase gallery images are displayed when their title or description includes the selected category (Events, Culture, Community, Highlights). Existing preview photos are shown when no matching published photos exist.
- The Team Members page keeps its member directory and gets the supplied purple-and-gold heading.
- No Supabase schema migration is required. To organize new photos, use the existing Gallery admin section and include the category word in each photo title or description.
- Other site sections and admin scripts are retained.
- Test locally with `py -m http.server 8000` from this folder.
