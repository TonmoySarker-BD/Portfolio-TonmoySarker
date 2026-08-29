# Deployment Guide

This guide details how to deploy the portfolio project to Vercel using GitHub Actions for CI/CD.

## 1. GitHub Repository Setup

Ensure your project is pushed to a GitHub repository, e.g., `TonmoySarker-BD/Portfolio-TonmoySarker.com`.

## 2. Vercel Project Configuration

1. Create an account on [Vercel](https://vercel.com).
2. Create a new project and link it to your GitHub repository.
3. Add all your production environment variables (from `.env.local`) in Vercel project settings -> Environment Variables.

## 3. GitHub Actions CI/CD Pipeline

The project includes a `.github/workflows/deploy.yml` file which runs the following on `push` to `main`:
1. **Quality checks**: Runs `npm run lint`, `npm run type-check`, and `npm run build`.
2. **Deploy to Vercel**: Uses the `amondnet/vercel-action` to push the build to Vercel automatically.

### Configuring GitHub Secrets

For the CI/CD pipeline to work, you need to configure the following secrets in your GitHub repository (**Settings > Secrets and variables > Actions**):

- `DATABASE_URL`: Your production Neon database connection string (needed for type checking/builds using Drizzle).
- `AUTH_SECRET`: Auth.js secret.
- `VERCEL_TOKEN`: Your Vercel account token (Create one in Vercel Account Settings > Tokens).
- `VERCEL_ORG_ID`: Your Vercel Organization ID (Find it in Vercel Account Settings).
- `VERCEL_PROJECT_ID`: Your Vercel Project ID (Find it in Project Settings > General).

## 4. Custom Domain DNS Configuration

1. Go to Vercel Project Settings > Domains.
2. Add your domain (`tonmoysarker.com`).
3. Vercel will provide A and CNAME records. Update these in your domain registrar's DNS settings (or Cloudflare if you are using it for DNS).

## 5. Manual Deployment Fallback

If GitHub Actions fails, you can trigger a manual deployment using the Vercel CLI:

```bash
npm i -g vercel
vercel login
vercel --prod
```
