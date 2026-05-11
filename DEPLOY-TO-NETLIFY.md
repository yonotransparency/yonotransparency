# Deploy to Netlify (Free) — Step-by-Step

  ## Zip structure at a glance

  ```
  transparency-portal-netlify/
  │
  ├── netlify.toml                  Netlify build + routing config
  ├── package.json                  All frontend & backend dependencies
  ├── vite.config.ts                Vite (React) build — no Replit plugins
  ├── tsconfig.json                 TypeScript config
  ├── index.html                    HTML entry point
  ├── database-setup.sql            Run once in Neon SQL Editor
  │
  ├── src/                          React frontend — IDENTICAL design to Replit
  │   ├── main.tsx
  │   ├── App.tsx
  │   ├── index.css
  │   ├── lib/
  │   │   └── api-client/           Local copy of API hooks (no workspace deps)
  │   │       ├── index.ts
  │   │       ├── custom-fetch.ts
  │   │       └── generated/
  │   │           ├── api.ts        All React Query hooks
  │   │           └── api.schemas.ts TypeScript types
  │   ├── hooks/
  │   ├── components/ui/            All shadcn/ui components
  │   └── pages/                    home, report, news, admin, info, not-found
  │
  └── netlify/
      └── functions/
          └── api.ts                One serverless function handles ALL /api/* routes
                                    (auth, apps, news, settings, download, healthz)
  ```

  ---

  ## Step 1 — Free Neon PostgreSQL database

  1. Go to **https://neon.tech** → Sign up free (GitHub works)
  2. Create new project → any region
  3. Go to **Connect** tab → copy the **Connection string**
     (looks like: `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`)
  4. In Neon dashboard → **SQL Editor** → paste contents of `database-setup.sql` → Run

  ---

  ## Step 2 — Deploy to Netlify

  ### Option A — Drag & Drop (fastest, no account linking)

  1. Go to **https://app.netlify.com** → log in
  2. "Add new site" → "Deploy manually"
  3. **Unzip this zip first**, then drag the `transparency-portal-netlify` folder onto the page
  4. Netlify runs `npm run build` automatically and deploys

  ### Option B — GitHub (best for updates)

  1. Push the unzipped folder contents to a new GitHub repo
  2. In Netlify: "Add new site" → "Import from Git" → pick your repo
  3. Build command: `npm run build` | Publish directory: `dist`

  ---

  ## Step 3 — Set Environment Variables

  Netlify → **Site Settings → Environment Variables → Add variable**

  | Variable         | Value                                             |
  |------------------|---------------------------------------------------|
  | `DATABASE_URL`   | Your Neon connection string from Step 1           |
  | `ADMIN_PASSWORD` | Your chosen password (default: `Admin@1234`)    |

  After adding → **Trigger redeploy**: Deploys tab → "Trigger deploy" → "Deploy site"

  ---

  ## Step 4 — Access your site

  | Page          | URL                                              |
  |---------------|--------------------------------------------------|
  | Public home   | `https://your-site.netlify.app/`               |
  | Admin login   | `https://your-site.netlify.app/admin/login`    |
  | Admin password| Whatever you set in `ADMIN_PASSWORD`           |

  ---

  ## Default passwords

  | Platform        | Default password |
  |-----------------|-----------------|
  | Replit live     | `Admin@1234`   |
  | PHP / cPanel    | `Admin123!`    |
  | **Netlify zip** | `Admin@1234`   |

  To change Netlify password: update `ADMIN_PASSWORD` env var in Netlify dashboard → redeploy.

  ---

  ## Troubleshooting

  | Symptom                     | Fix                                                        |
  |-----------------------------|------------------------------------------------------------|
  | `DATABASE_URL not set`      | Add env var in Netlify, trigger redeploy                   |
  | Login fails                 | Check `ADMIN_PASSWORD` matches what you type              |
  | Build error (Node version)  | Site Settings → Build → Environment → set NODE_VERSION=20  |
  | API returns 404             | Check `netlify.toml` redirects are present (they are)    |
  | Site shows blank page       | Check browser console; likely a JS error on load           |
  