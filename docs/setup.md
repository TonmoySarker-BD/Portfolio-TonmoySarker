# Setup Guide

This guide will walk you through setting up the required external services and environment variables for the portfolio project.

## 1. NeonDB Setup

NeonDB provides a serverless PostgreSQL database.

1. Go to [console.neon.tech](https://console.neon.tech)
2. Create an account or sign in.
3. Click "New Project" and name it `portfolio`.
4. Once created, copy the connection string from the dashboard.
5. Open your `.env.local` file and set the variable:
   ```env
   DATABASE_URL="postgres://username:password@ep-cold-butterfly-123456.us-east-2.aws.neon.tech/portfolio?sslmode=require"
   ```

## 2. GitHub OAuth App Setup

We use GitHub for admin authentication via Auth.js.

1. Go to [GitHub Developer Settings](https://github.com/settings/developers).
2. Click **New OAuth App**.
3. Fill in the details:
   - **Application name:** `Tonmoy Portfolio`
   - **Homepage URL:** `http://localhost:3000` (Change to `https://tonmoysarker.com` for production)
   - **Authorization callback URL:** `http://localhost:3000/api/auth/callback/github` (Change accordingly for production)
4. Click **Register application**.
5. Copy the **Client ID** and set it in your `.env.local`:
   ```env
   AUTH_GITHUB_ID="your_client_id"
   ```
6. Click **Generate a new client secret**, copy it, and set it:
   ```env
   AUTH_GITHUB_SECRET="your_client_secret"
   ```

## 3. Cloudflare R2 Setup

We use Cloudflare R2 for storing images and resumes.

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Navigate to **R2 Object Storage**.
3. Create a new bucket named `portfolio-files`.
4. Go back to R2 overview and click **Manage R2 API Tokens**.
5. Create a new API token with **Object Read & Write** permissions for the `portfolio-files` bucket.
6. Copy the credentials and add them to `.env.local`:
   ```env
   R2_ACCOUNT_ID="your_account_id"
   R2_ACCESS_KEY_ID="your_access_key"
   R2_SECRET_ACCESS_KEY="your_secret_access_key"
   R2_BUCKET_NAME="portfolio-files"
   ```
7. Set up a custom domain for public access:
   - In your bucket settings, go to **Settings > Public Access > Custom Domains**.
   - Add `files.example.com` (your bucket custom domain).
   - Cloudflare will automatically handle DNS and SSL.
8. Make sure the bucket allows public access via this domain. Update your env:
   ```env
   R2_PUBLIC_URL="https://files.example.com"
   ```

## 4. Resend Setup

Resend is used to send email notifications from the contact form.

1. Go to [Resend](https://resend.com) and create an account.
2. Go to **API Keys** and create a new key.
3. Copy the key and add it to `.env.local`:
   ```env
   RESEND_API_KEY="re_123456789"
   ```
4. Optional: Add and verify your domain in Resend to send from a custom address (e.g., `contact@example.com`).

## 5. Vercel Setup (for Deployment)

1. Go to [Vercel](https://vercel.com) and log in.
2. Click **Add New > Project**.
3. Import your GitHub repository (`Portfolio-TonmoySarker.com`).
4. In the configuration step, expand **Environment Variables** and add all variables from your `.env.local`.
5. Click **Deploy**.
6. Set up your custom domain (`tonmoysarker.com`) in the project settings > Domains.

## 6. Auth Secret

Auth.js requires a secret to encrypt tokens and email links.

1. Generate a secret by running:
   ```bash
   npx auth secret
   ```
   Or use OpenSSL:
   ```bash
   openssl rand -base64 32
   ```
2. Add it to `.env.local`:
   ```env
   AUTH_SECRET="your_generated_secret"
   ```
