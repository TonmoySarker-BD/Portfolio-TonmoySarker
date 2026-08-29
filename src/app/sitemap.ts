import { MetadataRoute } from 'next';
import { db } from '@/db';
import { projects, photos } from '@/db/schema';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://tonmoysarker.com';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/projects`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/photos`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.5 },
  ];

  try {
    // Dynamic project pages
    const allProjects = await db.select({ slug: projects.slug, updatedAt: projects.updatedAt }).from(projects);
    const projectPages: MetadataRoute.Sitemap = allProjects.map(p => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt || new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

    // Dynamic photo pages
    const allPhotos = await db.select({ slug: photos.slug, createdAt: photos.createdAt }).from(photos);
    const photoPages: MetadataRoute.Sitemap = allPhotos.map(p => ({
      url: `${baseUrl}/photos/${p.slug}`,
      lastModified: p.createdAt || new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

    return [...staticPages, ...projectPages, ...photoPages];
  } catch {
    // Return static pages only if database is unavailable
    return staticPages;
  }
}
