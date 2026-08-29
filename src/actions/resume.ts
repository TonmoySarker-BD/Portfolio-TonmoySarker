'use server'

import { db } from '@/db'
import { resumeVersions } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { deleteFromR2, uploadToR2 } from '@/lib/r2'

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
    const data = await db.select().from(resumeVersions).where(eq(resumeVersions.isActive, true))
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function uploadResume(formData: FormData) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const file = formData.get('file') as File
    if (!file) throw new Error('No file provided')

    // Upload to R2
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileUrl = await uploadToR2(buffer, file.name, file.type)

    // Get latest version
    const latest = await db.select({ version: resumeVersions.version }).from(resumeVersions).orderBy(desc(resumeVersions.version)).limit(1)
    const nextVersion = latest.length > 0 ? latest[0].version + 1 : 1

    await db.transaction(async (tx) => {
      // Set others to inactive
      await tx.update(resumeVersions).set({ isActive: false }).where(eq(resumeVersions.isActive, true))
      
      // Insert new version
      await tx.insert(resumeVersions).values({
        fileName: file.name,
        fileUrl: fileUrl,
        fileSize: file.size,
        version: nextVersion,
        isActive: true,
      })
    })

    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function setActiveVersion(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.transaction(async (tx) => {
      await tx.update(resumeVersions).set({ isActive: false })
      await tx.update(resumeVersions).set({ isActive: true }).where(eq(resumeVersions.id, id))
    })
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteResumeVersion(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const resume = await db.select().from(resumeVersions).where(eq(resumeVersions.id, id))
    if (!resume.length) throw new Error('Resume not found')

    if (resume[0].fileUrl) {
      await deleteFromR2(resume[0].fileUrl)
    }

    await db.delete(resumeVersions).where(eq(resumeVersions.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
