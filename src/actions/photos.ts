'use server'

import { db } from '@/db'
import { photos } from '@/db/schema'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { photoSchema } from '@/lib/validations'
import { deleteFromR2 } from '@/lib/r2'

export async function getPhotos() {
  try {
    const data = await db.select().from(photos).orderBy(asc(photos.sortOrder))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getPhotoBySlug(slug: string) {
  try {
    const data = await db.select().from(photos).where(eq(photos.slug, slug))
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getFeaturedPhotos(limit?: number) {
  try {
    const data = limit
      ? await db.select().from(photos).where(eq(photos.featured, true)).orderBy(asc(photos.sortOrder)).limit(limit)
      : await db.select().from(photos).where(eq(photos.featured, true)).orderBy(asc(photos.sortOrder))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function createPhoto(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = photoSchema.parse(formData)
    await db.insert(photos).values(validatedData)
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updatePhoto(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = photoSchema.parse(formData)
    await db.update(photos).set(validatedData).where(eq(photos.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deletePhoto(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const photo = await db.select().from(photos).where(eq(photos.id, id))
    if (!photo.length) throw new Error('Photo not found')

    if (photo[0].imageUrl) {
      await deleteFromR2(photo[0].imageUrl)
    }

    await db.delete(photos).where(eq(photos.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function setPhotoFeatured(id: string, featured: boolean) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.update(photos).set({ featured }).where(eq(photos.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
