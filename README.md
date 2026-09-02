# Tonmoy Sarker — Portfolio & CMS Dashboard ..

A modern, dynamic portfolio website with a full CMS-style admin dashboard.

**Live:** [tonmoysarker.com](https://tonmoysarker.com)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Database | NeonDB (Serverless PostgreSQL) |
| ORM | Drizzle ORM |
| Auth | Auth.js v5 (GitHub OAuth + Credentials) |
| Styling | Tailwind CSS v4 + Custom Theme System |
| File Storage | Cloudflare R2 (files.tonmoysarker.com) |
| Email | Resend |
| Deployment | Vercel + GitHub Actions CI/CD |

## Features

### Public Portfolio
- Responsive single-page design (light, modern, professional)
- Projects gallery with filtering
- SEO-optimized photo gallery (Google Image search ready)
- Experience & education timeline
- Contact form with email notifications
- Resume download with version management
- Lighthouse 100 across all categories

### Admin Dashboard (/dashboard)
- Profile management
- Projects CRUD with image uploads
- Skills management with categories
- Experience & education management
- Photo gallery management with SEO metadata
- Resume version management (upload, set active, history)
- Contact messages inbox with email notifications
- Site settings (SEO meta, analytics)

## Quick Start

### Prerequisites
- Node.js 22+
- npm 10+
- NeonDB account ([neon.tech](https://neon.tech))
- Cloudflare account with R2 ([cloudflare.com](https://dash.cloudflare.com))
- GitHub OAuth app ([github.com/settings/developers](https://github.com/settings/developers))
- Resend account ([resend.com](https://resend.com))

### Setup

1. **Clone & install**
   ```bash
   git clone https://github.com/TonmoySarker-BD/Portfolio-TonmoySarker.com.git
   cd Portfolio-TonmoySarker.com
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your credentials (see docs/setup.md)
   ```

3. **Push database schema**
   ```bash
   npm run db:push
   ```

4. **Seed initial data**
   ```bash
   npm run db:seed
   ```

5. **Start development**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── (public)/          # Public portfolio pages
│   ├── dashboard/         # Admin CMS dashboard
│   ├── login/             # Authentication
│   └── api/               # API routes
├── components/
│   ├── ui/                # Shadcn/UI components
│   ├── public/            # Portfolio components
│   └── dashboard/         # Dashboard components
├── db/                    # Database schema & seed
├── actions/               # Server Actions (CRUD)
├── lib/                   # Auth, R2, email, utils
└── types/                 # TypeScript types
```

## Documentation

Detailed documentation is available in the `docs/` folder:

- [Setup Guide](docs/setup.md) — Local development, service accounts
- [Database](docs/database.md) — Schema design, migrations
- [Authentication](docs/authentication.md) — Auth flows, security
- [Dashboard Guide](docs/dashboard-guide.md) — CMS usage
- [File Storage](docs/file-storage.md) — Cloudflare R2, custom domain
- [Theming](docs/theming.md) — Color system, customization
- [SEO](docs/seo.md) — Structured data, sitemaps
- [Deployment](docs/deployment.md) — Vercel, CI/CD, DNS
- [API Reference](docs/api-reference.md) — Server actions
- [Roadmap](docs/roadmap.md) — Future features

## Theming

All colors are defined in `src/app/globals.css` using CSS custom properties. To change the brand color, edit the hue value (currently `250` = blue):

```css
--brand-500: oklch(0.56 0.18 250); /* Change 250 to any hue 0-360 */
```

## Deployment

The project auto-deploys to Vercel via GitHub Actions on push to `main`. See [docs/deployment.md](docs/deployment.md).

## License

MIT © Tonmoy Sarker
