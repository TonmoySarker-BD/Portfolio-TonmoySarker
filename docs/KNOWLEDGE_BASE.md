# Knowledge Base

This document tracks development progress, architectural decisions, and project conventions.

## Phase 1 Status

**Completed Features:**
- ✅ Next.js 16 App Router setup with Turbopack
- ✅ Tailwind CSS v4 styling & shadcn/ui components
- ✅ NeonDB PostgreSQL + Drizzle ORM integration
- ✅ Auth.js v5 authentication (GitHub + Admin credentials)
- ✅ Public portfolio pages (Home, Projects, Photos, Contact)
- ✅ Admin Dashboard CMS (Profile, Projects, Skills, Experience, Education)
- ✅ Cloudflare R2 integration for file uploads
- ✅ Sitemaps & robots.txt generation
- ✅ GitHub Actions CI/CD setup
- ✅ Seed script for initial database population

## Phase 2 Roadmap

- Blog with Tiptap editor
- Analytics dashboard
- Newsletter integration
- Dark mode toggle
- i18n (Internationalization)

## Key Architectural Decisions

1. **Next.js App Router**: Chosen for Server Components performance and simplified routing.
2. **NeonDB + Drizzle**: Serverless Postgres provides excellent cold start times on Vercel. Drizzle offers type-safe SQL without heavy abstractions.
3. **Tailwind v4**: Native CSS custom properties make theming dynamic and simpler without bloated JS runtime solutions.
4. **Cloudflare R2**: Chosen over AWS S3 or Vercel Blob for zero egress fees and easy custom domain setup (`files.tonmoysarker.com`).
5. **Auth.js v5**: Handles secure sessions at the edge/server level with minimal configuration.

## Known Issues / Resolved Items

- [x] **Rate limiting on contact form submission**: Implemented in-memory sliding window rate limiter (`src/lib/rate-limit.ts`) checking client IP headers in `sendMessage` action (max 5 submissions per 10 minutes).
- [x] **Optimistic UI updates to dashboard data tables**: All dashboard management views (Projects, Skills, Experience, Education, Messages, Resume, Profile, Settings) now feature real server action integration with immediate optimistic state updates and graceful error rollback.

## Conventions

- **Contact Email Subject Format:** `{name} from Portfolio`
- **Resume Download Filename:** `TonmoySarkerResume.pdf`
- **File Storage Host:** `files.tonmoysarker.com`
