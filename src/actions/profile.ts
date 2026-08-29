'use server'

import { db } from '@/db'
import { profile } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { profileSchema } from '@/lib/validations'

export async function getProfile() {
  try {
    const data = await db.select().from(profile).limit(1)
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updateProfile(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = profileSchema.parse(formData)
    
    const existing = await db.select().from(profile).limit(1)
    if (existing.length > 0) {
      await db.update(profile).set({ ...validatedData, updatedAt: new Date() }).where(eq(profile.id, existing[0].id))
    } else {
      await db.insert(profile).values({ ...validatedData })
    }
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
