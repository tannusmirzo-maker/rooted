# Rooted — Tree Passport System

**Rooted** is a student-friendly tree passport web app built for team **Frozen Horse House** in Tashkent, Uzbekistan. Every tree planted or restored gets a permanent ID (`SPECIES-YEAR-NUMBER`, e.g. `PLAORI-2025-0001`), a printable QR code tag, and a history of seasonal check-ups updated right from a phone.

> Inspired by Uzbekistan's tree passport initiative — built with simple, free, well-commented code and **zero paid API keys**.

---

## Tech Stack

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS v3**
- **SQLite + Prisma 6** (`prisma/dev.db` — local file database, no external server required)
- **Leaflet + OpenStreetMap** (loaded strictly on the client)
- **Recharts** (Project Progress chart, per-tree growth charts, and Analysis dashboard)
- **qrcode** (generates crisp QR codes linking to each tree's public passport page)
- **bcryptjs + Zod** (hashed passwords, validated forms, and httpOnly cookie sessions)
- **Local uploads folder** (`uploads/` — JPEG, PNG, and WebP images checked by magic bytes, max 5 MB each)

---

## Quick Start

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Note about Node.js on this computer:** Portable Node.js v22 LTS was downloaded and SHA-256 verified to `%LOCALAPPDATA%\Programs\nodejs`. If `npm` is not yet recognized in a new terminal, install Node.js 22 LTS from [nodejs.org](https://nodejs.org/) or add `%LOCALAPPDATA%\Programs\nodejs` to your Windows `PATH`.

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start local development server on port 3000 |
| `npm run build` | Generate Prisma Client and build production app |
| `npm run start` | Run the production build locally |
| `npm run db:push` | Sync `prisma/schema.prisma` to `prisma/dev.db` |
| `npm run db:seed` | Seed demo data if tables are empty |
| `npm run db:reset` | **Wipe and reset the database back to the classroom demo state** (also clears user-uploaded photos in `uploads/`) |

---

## Demo Admin Logins

Visit **http://localhost:3000/admin/login** (or click **Admin** in the top navigation bar).

All 4 demo accounts share the password: **`Rooted2026!`**

| Admin ID | Name | Role | Permissions |
| --- | --- | --- | --- |
| `ADM-0001` | Malika Karimova | Coordinator | Full access + can add/deactivate team admin accounts |
| `ADM-0002` | Rustambek Alimov | Local leader | Trees, updates, analysis, species, volunteer applications, CSV exports |
| `ADM-0003` | Diyora Toshmatova | Project participant | Trees, updates, analysis, species, volunteer applications, CSV exports |
| `ADM-0004` | Bekzod Nematov | Volunteer | Trees, updates, analysis, species, volunteer applications, CSV exports |

*Privacy note:* Admin names, admin IDs, and volunteer applications are **never** shown on public pages or public API endpoints.

---

## Where to Edit Site Texts & Contacts

All public texts, project mission, About page drafts, Tashkent district options, and contact placeholders (`[EMAIL]`, `[PHONE]`, `[TELEGRAM_LINK]`, `[INSTAGRAM_HANDLE]`) live in **one file**:

- [`src/content/siteContent.ts`](src/content/siteContent.ts)

Look for `[EXAMPLE]` and square-bracket tags like `[EMAIL]` to replace sample text with your team's real details.

---

## How the Tree Passport System Works

### Permanent Tree IDs
- Format: **`SPECIES-YEAR-NUMBER`** (example: `PLAORI-2025-0001`).
- The 6-letter species code = first 3 letters of the genus + first 3 letters of the species (e.g. *Platanus orientalis* → `PLAORI`).
- A `TreeSequence` table increments atomically inside a Prisma transaction so IDs are **unique and never reused**.

### Demo Dataset
- **20 trees** around Alisher Navoi National Park (*Milliy Bog'*), Tashkent, each with **2–4 updates** over time.
- **6 species:** *Platanus orientalis*, *Catalpa bignonioides*, *Morus alba*, *Fraxinus sogdiana*, *Celtis caucasica*, *Juniperus seravschanica*.
- Includes mostly healthy trees, several needing attention (Poor/Critical health or 60+ days without an update), **1 dead tree**, and **1 transplanted tree**.
- **3 demo volunteer applications** (`new`, `contacted`, `accepted`).
- Custom hand-crafted botanical SVG illustrations in `public/illustrations/` (no external random photos).

### Health Checklist Suggestion Rubric
Every update computes a transparent score from the checklist (`src/lib/health.ts`):
- `0–1 pts` → **Good** (circle `G`)
- `2–4 pts` → **Fair** (square `F`)
- `5–7 pts` → **Poor** (diamond `P`)
- `8+ pts` (or `dead` / `removed`) → **Critical** (triangle `C`)

Admins can always override the suggested grade on the form.

### Code Map for Students

```text
prisma/
  schema.prisma        Database tables (Species, TreeSequence, Tree, TreeUpdate, Photo, Admin, Session, VolunteerApplication)
  seed.ts              Classroom demo data generator
scripts/
  reset-demo.ts        Resets SQLite DB + uploads folder
public/
  illustrations/       Hand-crafted botanical SVG demo art
src/
  content/             Single editable site text file (siteContent.ts)
  lib/                 Auth, health rubric, ID generator, uploads, CSV, analytics, validation
  components/          Reusable header, footer, maps, charts, forms, badges, QR card
  app/(public)/        Public pages: /, /about, /map, /trees/[treeCode], /volunteer, /contact
  app/admin/           Admin login + protected pages (/admin, /trees, /analysis, /volunteers, /species, /team)
  app/api/             REST endpoints for public data, auth, uploads, admin CRUD, and CSV exports
```

---

## Deploying Online (What Would Be Needed)

SQLite and local disk uploads are great for local demos and classrooms, but most cloud hosts use ephemeral filesystems. To run Rooted reliably online:

1. **Database:** Switch Prisma's datasource provider in `prisma/schema.prisma` from `sqlite` to `postgresql` and connect a managed PostgreSQL database (e.g. Supabase, Neon, or Railway).
2. **Photo storage:** Replace local disk saving in `src/lib/uploads.ts` with cloud object storage (e.g. Cloudflare R2, AWS S3, or Supabase Storage) so uploaded photos survive restarts and redeploys.
3. **HTTPS & cookies:** Deploy behind HTTPS and set `COOKIE_SECURE="true"` in the server environment variables so session cookies are only transmitted over TLS.
4. **Real accounts & security:** Reset demo data or remove demo admins (`Rooted2026!`), create real strong coordinator/team passwords, add rate limiting to `/api/auth/login` and `/api/volunteers`, and consider adding email notifications for new volunteer forms.
5. **Backups & custom domain:** Schedule daily database backups, update `siteContent.ts` with real contacts, and point your domain to the app so printed QR codes stay permanent.
6. **Public map tiles:** Heavy traffic should consider a cached or dedicated OpenStreetMap tile provider to respect the public OSM tile usage policy.
