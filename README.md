# EnglishHub
React + Vite app. Runs now on browser local storage; Supabase is optional until you connect it.

## Run locally
    npm install
    npm run dev        # http://localhost:5173

## Configure Supabase
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Copy `.env.example` to `.env`, fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (anon key only, never the service role key).
4. Authentication → Providers → enable Email.
5. After signing up, make yourself admin: `update profiles set role='admin' where id='<your user id>';`

## Deploy (Vercel)
Push to GitHub → Import in Vercel → add the two env vars → Deploy.

## Invite your two friends
Create a group (insert into `groups`), share its `invite_code`. Each friend signs up, then calls `supabase.rpc('join_group',{code})`. A database trigger blocks a 4th member.

## Status
Done: all 9 sections work with local storage (XP, quiz, flashcards, recorder, planner, tests history).
Not done yet: auth screens, syncing to Supabase, leaderboard from live data, admin panel, listening/pronunciation/conversation pages, charts.
