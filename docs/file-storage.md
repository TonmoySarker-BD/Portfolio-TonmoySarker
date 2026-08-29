# File Storage Guide

This project uses Cloudflare R2 for all user-uploaded content, providing zero-egress fee object storage compatible with the S3 API.

## 1. R2 Bucket Structure

The `portfolio-files` bucket is organized into the following prefixes (folders):

- `avatar/` - Profile pictures and site logos.
- `projects/` - Project screenshots and cover images.
- `photos/` - Photography portfolio images.
- `resume/` - PDF versions of the resume.
- `logos/` - Skills/technologies icons if custom uploaded.
- `og/` - Open Graph dynamic images (future).

## 2. Custom Domain Setup

Public access to files is routed through a Cloudflare custom domain:
**`https://files.tonmoysarker.com`**

This allows Next.js `next/image` to safely load and optimize images from this single domain.

Ensure `next.config.mjs` has the remote pattern configured:
```javascript
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'files.tonmoysarker.com',
      },
    ],
  },
};
```

## 3. How Uploads Work

1. In the CMS dashboard, a user selects a file.
2. The client requests a pre-signed upload URL or sends the file via multipart form-data to a Next.js Server Action / API Route.
3. The server uses the AWS SDK v3 (`@aws-sdk/client-s3`) to stream the file directly into Cloudflare R2.
4. The database stores the relative path or full URL (`https://files.tonmoysarker.com/...`).

## 4. File Naming Conventions

To prevent collisions and cache issues:
- Resumes: `resume-{timestamp}.pdf` or overwrite `TonmoySarkerResume.pdf`.
- Images: `{uuid}-{original-slug}.{ext}`

## 5. CORS Configuration

If you implement client-side direct uploads (presigned URLs), configure CORS on your R2 bucket:
```json
[
  {
    "AllowedOrigins": ["https://tonmoysarker.com", "http://localhost:3000"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedHeaders": ["*"]
  }
]
```

## 6. Backup Strategy

Because R2 is inexpensive, backups can be automated using Cloudflare Workers or simple periodic syncs using the `rclone` CLI tool to local storage or another cloud provider.
