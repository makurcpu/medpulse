# Repository layout

MedPulse is an **independent repository** from SocialMindAI. Each project has its own dependencies, Vercel project, and Supabase database.

| Project | GitHub repo | Vercel project | Database |
|---------|-------------|----------------|----------|
| **MedPulse** (this repo) | `makurcpu/medpulse` | `medpulse` | Dedicated Supabase/Postgres (PostGIS) |
| **SocialMindAI** | `makurcpu/socialmindai` | `socialmindai` | Supabase project `dnpvjsntkhsogfvfzrv` |

## MedPulse (this repo)

- **Package name:** `medpulse` (workspace packages: `@medpulse/*`)
- **Web deploy:** Vercel project `medpulse`, config in `vercel.json`
- **Env vars:** copy `.env.example` — use `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, etc.
- **Database:** run migrations in `data/migrations/` against your MedPulse Supabase/Postgres instance

## Vercel setup

1. Create or use Vercel project **`medpulse`**
2. Connect GitHub repo **`makurcpu/medpulse`**
3. Root directory: `/` (repository root)
4. Do **not** point this project at the SocialMindAI repo

## Supabase setup

MedPulse uses a **different** Supabase project than SocialMindAI. Never reuse SocialMindAI's `VITE_SUPABASE_*` keys here.

1. Create a Supabase project for MedPulse (or use existing MedPulse project)
2. Run `data/migrations/*.sql` in the SQL editor
3. Set env vars in Vercel from `.env.example`

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Web app: `apps/web` (Next.js). API and other services: see `DEPLOYMENT_GUIDE.md`.
