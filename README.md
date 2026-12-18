# APEX Discover

An independent opportunity discovery site using APEX's navy/silver visual identity. Students can browse published opportunities, open a dedicated detail page, check requirements with interactive checkboxes, and use the APEX Guide assistant for checklist guidance. Admins manually add and publish opportunities through a protected dashboard.

## Stack

- Next.js 15 + React 19 + TypeScript
- Supabase Postgres + Auth with Row Level Security
- Responsive custom CSS, APEX navy/silver visual system, Tajawal font fallback
- Lucide icons and a custom CSS robot illustration / APEX Guide widget

## Run locally

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Create a Supabase project.
4. Run `supabase/schema.sql` in Supabase SQL Editor.
5. Copy `.env.example` to `.env.local` and set the Supabase project URL and anon key.
6. Create your admin login in Supabase Dashboard → Authentication → Users.
7. Copy that user's UUID and run `insert into public.discover_admins(user_id) values ('YOUR-UUID');` in SQL Editor.
8. Run `npm run dev` and open http://localhost:3000.

## Routes

- `/` public opportunity directory, search, category filters and APEX robot artwork / guide widget
- `/opportunity/[id]` public detail page, interactive eligibility checklist, saved checkbox state in the same browser, and contextual APEX Guide
- `/admin` admin sign-in and manual opportunity management

## Eligibility checker

- Every requirement is displayed as a checkbox.
- Checked count and percentage update immediately.
- Required conditions not checked are called out separately.
- Checklist state is saved in the visitor's browser per opportunity; no student account is needed.
- The APEX Guide uses the current checklist state to answer basic contextual questions. It is a guided helper, not a connected generative AI model.
- The checklist is a self-assessment, not an official eligibility decision or an acceptance guarantee.

## Security notes

- Do not put a Supabase service-role key in the browser or in `.env` variables prefixed with `NEXT_PUBLIC_`.
- RLS allows public reads only for published opportunities.
- Only UUIDs explicitly inserted into `discover_admins` can create, update, or delete opportunities.

## Current scope / limitations

The admin currently supports manual creation, publishing/unpublishing and deletion. Image URLs are supported; direct file uploads, editing an existing opportunity, WhatsApp post generation, calendar reminders, student accounts and application tracking are not included yet. The APEX Guide is currently a local guided assistant and does not call an AI API.
