import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { listFromR2, deleteFromR2, getPublicUrl } from '@/lib/r2';
import { db } from '@/db';
import { photos, siteSettings, resumeVersions } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

// GET /api/media?folder=photos|files
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const folderParam = searchParams.get('folder');
    const folder =
      folderParam === 'photos' || folderParam === 'files' ? folderParam : undefined;

    const items = await listFromR2(folder);
    return NextResponse.json({ items });
  } catch (error) {
    console.error('Media list error:', error);
    return NextResponse.json({ error: 'Failed to list media' }, { status: 500 });
  }
}

// DELETE /api/media  body: { key: string }
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await req.json()) as { key?: string };
    const key = body.key?.trim();

    if (!key) {
      return NextResponse.json({ error: 'key is required' }, { status: 400 });
    }

    // 1. Delete from R2
    await deleteFromR2(key);

    // 2. Build the public URL for this key
    const url = getPublicUrl(key);

    // 3. Best-effort DB cleanup — remove any rows that reference this URL
    //    Photos table: delete the row if its imageUrl matches
    await db.delete(photos).where(eq(photos.imageUrl, url));

    //    Site settings: null out any setting whose value is this URL
    await db
      .update(siteSettings)
      .set({ value: null })
      .where(eq(siteSettings.value, url));

    //    Resume versions: delete matching rows and promote latest remaining if active was removed
    const matchingResumes = await db
      .select({ id: resumeVersions.id, isActive: resumeVersions.isActive })
      .from(resumeVersions)
      .where(eq(resumeVersions.fileUrl, url));

    if (matchingResumes.length > 0) {
      await db.delete(resumeVersions).where(eq(resumeVersions.fileUrl, url));
      if (matchingResumes.some((r) => r.isActive)) {
        const latestRemaining = await db
          .select({ id: resumeVersions.id })
          .from(resumeVersions)
          .orderBy(desc(resumeVersions.version))
          .limit(1);

        if (latestRemaining.length > 0) {
          await db
            .update(resumeVersions)
            .set({ isActive: true })
            .where(eq(resumeVersions.id, latestRemaining[0].id));
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Media delete error:', error);
    return NextResponse.json({ error: 'Failed to delete media' }, { status: 500 });
  }
}
