# AuraSocial — Full-Stack React + Supabase Social Media App

Dark-mode mobile-first Social Media App (Feed, Following, Reels, Friends, Inbox, Profile) connected to **Supabase Auth, PostgreSQL, and Storage**.

## Setup Steps (စတင်အသုံးပြုနည်း)

1. **Create a Supabase Project** at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run the entire `supabase/schema.sql` file.
3. Copy `.env.example` to `.env` and fill in your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Install dependencies and run locally:
   ```bash
   npm install
   npm run dev
   ```
5. Deploy easily to **Vercel** or **Netlify** (or import into **Bolt.new**).
