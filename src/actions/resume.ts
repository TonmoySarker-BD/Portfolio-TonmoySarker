'use server'

import { db } from '@/db'
import { resumeVersions } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { deleteFromR2, extractR2Key, uploadToR2 } from '@/lib/r2'

const MAX_RESUME_SIZE_BYTES = 4 * 1024 * 1024

function buildResumeR2Key(originalName: string, version: number): string {
  const baseName = originalName.replace(/\.pdf$/i, '')
  const slug =
    baseName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'resume'

  return `files/resume-v${version}-${slug}-${Date.now()}.pdf`
}

function revalidateResumePaths() {
  revalidatePath('/')
  revalidatePath('/resume')
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/resume')
}

export async function getResumeVersions() {
  try {
    const data = await db.select().from(resumeVersions).orderBy(desc(resumeVersions.version))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getActiveResume() {
  try {
    const data = await db
      .select()
      .from(resumeVersions)
      .where(eq(resumeVersions.isActive, true))
      .orderBy(desc(resumeVersions.version))
      .limit(1)
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function uploadResume(formData: FormData) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const file = formData.get('file') as File | null
    if (!file || file.size === 0) throw new Error('No file provided')

    if (file.size > MAX_RESUME_SIZE_BYTES) {
      throw new Error('File size must be 4MB or less')
    }

    const isPdfMimeOrExt =
      file.type === 'application/pdf' ||
      file.type === 'application/x-pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!isPdfMimeOrExt) {
      throw new Error('Please upload a PDF file only')
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new Error('Invalid PDF file')
    }

    // Get latest version
    const latest = await db
      .select({ version: resumeVersions.version })
      .from(resumeVersions)
      .orderBy(desc(resumeVersions.version))
      .limit(1)
    const nextVersion = latest.length > 0 ? latest[0].version + 1 : 1

    const key = buildResumeR2Key(file.name, nextVersion)
    const fileUrl = await uploadToR2(buffer, key, 'application/pdf')

    try {
      await db.batch([
        db.update(resumeVersions).set({ isActive: false }).where(eq(resumeVersions.isActive, true)),
        db.insert(resumeVersions).values({
          fileName: file.name,
          fileUrl,
          fileSize: file.size,
          version: nextVersion,
          isActive: true,
        }),
      ])
    } catch (dbError) {
      // Clean up orphaned R2 object if DB batch fails
      await deleteFromR2(key).catch((cleanupErr) => {
        console.error('Failed to clean up orphaned resume in R2:', cleanupErr)
      })
      throw dbError
    }

    revalidateResumePaths()
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function setActiveVersion(id: string) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const existing = await db
      .select({ id: resumeVersions.id })
      .from(resumeVersions)
      .where(eq(resumeVersions.id, id))
      .limit(1)

    if (!existing.length) throw new Error('Resume version not found')

    await db.batch([
      db.update(resumeVersions).set({ isActive: false }).where(eq(resumeVersions.isActive, true)),
      db.update(resumeVersions).set({ isActive: true }).where(eq(resumeVersions.id, id)),
    ])

    revalidateResumePaths()
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteResumeVersion(id: string) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const resume = await db.select().from(resumeVersions).where(eq(resumeVersions.id, id))
    if (!resume.length) throw new Error('Resume not found')

    const target = resume[0]
    if (target.fileUrl) {
      await deleteFromR2(extractR2Key(target.fileUrl))
    }

    await db.delete(resumeVersions).where(eq(resumeVersions.id, id))

    if (target.isActive) {
      const latestRemaining = await db
        .select({ id: resumeVersions.id })
        .from(resumeVersions)
        .orderBy(desc(resumeVersions.version))
        .limit(1)

      if (latestRemaining.length > 0) {
        await db
          .update(resumeVersions)
          .set({ isActive: true })
          .where(eq(resumeVersions.id, latestRemaining[0].id))
      }
    }

    revalidateResumePaths()
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
