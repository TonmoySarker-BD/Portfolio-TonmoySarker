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

    const validFolders = ['photos', 'projects', 'resume', 'avatar', 'logos'];
    const uploadFolder = folder && validFolders.includes(folder) ? folder : 'uploads';

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const extension = file.name.split('.').pop() || 'bin';
    const filename = `${timestamp}-${Math.random().toString(36).substring(2, 15)}.${extension}`;
    const key = `${uploadFolder}/${filename}`;

    const url = await uploadToR2(buffer, key, file.type);

    return NextResponse.json({ url, key });
  } catch (error) {
    console.error('Upload API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
