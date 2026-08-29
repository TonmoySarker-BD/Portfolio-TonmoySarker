import { db } from '@/db';
import { photos } from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://tonmoysarker.com';

  try {
    const allPhotos = await db.select({
      slug: photos.slug,
      url: photos.imageUrl,
      title: photos.title,
      altText: photos.alt,
      description: photos.description,
    }).from(photos);

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${allPhotos.map(photo => `
  <url>
    <loc>${baseUrl}/photos/${photo.slug}</loc>
    <image:image>
      <image:loc>${photo.url}</image:loc>
      <image:title><![CDATA[${photo.title || photo.altText || ''}]]></image:title>
      <image:caption><![CDATA[${photo.description || photo.altText || ''}]]></image:caption>
    </image:image>
  </url>
  `).join('')}
</urlset>`;

    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate',
      },
    });
  } catch {
    // Return empty sitemap if database is unavailable
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
</urlset>`;

    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  }
}
