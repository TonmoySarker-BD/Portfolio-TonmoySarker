'use server'

import { db } from '@/db'
import { experiences } from '@/db/schema'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { experienceSchema } from '@/lib/validations'

export async function getExperiences() {
  try {
    const data = await db.select().from(experiences).orderBy(asc(experiences.sortOrder))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function createExperience(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = experienceSchema.parse(formData)
    await db.insert(experiences).values(validatedData)
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updateExperience(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = experienceSchema.parse(formData)
    await db.update(experiences).set(validatedData).where(eq(experiences.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteExperience(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.delete(experiences).where(eq(experiences.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
