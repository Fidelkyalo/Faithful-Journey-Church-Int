# Faithful Journey Church International

Public website + admin panel, backed by Supabase. Static files: host on GitHub Pages, Netlify or Vercel.

## Setup (once): fastest path is supabase/setup.sql (one paste)
1. **Supabase** → SQL Editor: run `supabase/schema.sql`, then `supabase/seed.sql` (loads the 12 ministries and pastors).
2. Supabase → Project Settings → API: copy the **anon public** key into `js/config.js` (`SUPABASE_ANON_KEY`).
3. Supabase → Authentication → Users → *Add user* (your email + password). Then in the SQL Editor:
   `update public.profiles set role='admin' where email='YOUR-EMAIL';`
4. Open `/admin/`, sign in. Add more staff by creating users in Supabase Auth, then set their role (member / editor / admin) under **Users & admins**.
5. In **Live & listen links**, paste your YouTube, Facebook, Instagram, Spotify and Podbean URLs.

## What the admin manages
Sermons, events, ministries and their pastors, testimonies (approve/reject), prayer requests, messages, event registrations, ministry sign-ups, newsletter subscribers, donations (records), users and roles, and the Watch Live / Listen on the Go links. Every table exports to CSV.

## Notes
- Never put the `service_role` key in this repo. Row Level Security protects the data; visitors can only submit forms and read published content.
- Donations are **recorded as pending** only. No payment gateway (M-Pesa/Stripe) is connected yet.
- Leader photos: put files in `images/leaders/` (see its README) or paste a photo URL in the ministry's admin form.
- Pages not yet reading from the database: homepage "latest sermon", About leadership, prayer-wall feed.
