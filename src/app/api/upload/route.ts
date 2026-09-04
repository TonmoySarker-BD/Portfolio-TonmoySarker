import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { uploadToR2 } from '@/lib/r2';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = formData.get('folder') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const validFolders = ['photos', 'files'];
    const uploadFolder = folder && validFolders.includes(folder) ? folder : 'files';

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Extract and slugify the original filename for SEO-friendly keys
    const nameParts = file.name.split('.');
    const extension = (nameParts.pop() ?? 'bin').toLowerCase();
    const rawName = nameParts.join('.') || 'file';

    // Slugify: lowercase, replace spaces/special chars with hyphens, trim hyphens
    const slug = rawName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60); // cap length

    // 6-char unique suffix to prevent collisions (same filename uploaded twice)
    const suffix = Math.random().toString(36).slice(2, 8);
    const filename = `${slug}-${suffix}.${extension}`;
    const key = `${uploadFolder}/${filename}`;

    const url = await uploadToR2(buffer, key, file.type);

    return NextResponse.json({ url, key });
  } catch (error) {
    console.error('Upload API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
