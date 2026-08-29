'use server'

import { db } from '@/db'
import { projects } from '@/db/schema'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { projectSchema } from '@/lib/validations'

export async function getProjects() {
  try {
    const data = await db.select().from(projects).orderBy(asc(projects.sortOrder))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getProject(id: string) {
  try {
    const data = await db.select().from(projects).where(eq(projects.id, id))
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getProjectBySlug(slug: string) {
  try {
    const data = await db.select().from(projects).where(eq(projects.slug, slug))
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getFeaturedProjects() {
  try {
    const data = await db.select().from(projects).where(eq(projects.featured, true)).orderBy(asc(projects.sortOrder))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function createProject(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = projectSchema.parse(formData)
    await db.insert(projects).values(validatedData)
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updateProject(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = projectSchema.parse(formData)
    await db.update(projects).set({ ...validatedData, updatedAt: new Date() }).where(eq(projects.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteProject(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.delete(projects).where(eq(projects.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
