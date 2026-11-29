'use server'

import { db } from '@/db'
import { projects } from '@/db/schema'
import { eq, asc, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { projectSchema } from '@/lib/validations'

function revalidateProjectPaths(slug?: string) {
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/projects')
  if (slug) {
    revalidatePath(`/projects/${slug}`)
  }
}

export async function getProjects() {
  try {
    const data = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), desc(projects.createdAt))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function getProject(id: string) {
  try {
    const data = await db.select().from(projects).where(eq(projects.id, id))
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function getProjectBySlug(slug: string) {
  try {
    const data = await db.select().from(projects).where(eq(projects.slug, slug))
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function getFeaturedProjects() {
  try {
    const data = await db
      .select()
      .from(projects)
      .where(eq(projects.featured, true))
      .orderBy(asc(projects.sortOrder), desc(projects.createdAt))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function createProject(formData: unknown) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const validatedData = projectSchema.parse(formData)
    await db.insert(projects).values({
      title: validatedData.title.trim(),
      slug: validatedData.slug.trim(),
      description: validatedData.description?.trim() || null,
      longDescription: validatedData.longDescription?.trim() || null,
      thumbnailUrl: validatedData.thumbnailUrl?.trim() || null,
      liveUrl: validatedData.liveUrl?.trim() || null,
      githubUrl: validatedData.githubUrl?.trim() || null,
      techStack: (validatedData.techStack || []).map((s) => s.trim()).filter(Boolean),
      featured: Boolean(validatedData.featured),
      sortOrder: validatedData.sortOrder ?? 1,
    })

    revalidateProjectPaths(validatedData.slug.trim())
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateProject(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const validatedData = projectSchema.parse(formData)
    await db
      .update(projects)
      .set({
        title: validatedData.title.trim(),
        slug: validatedData.slug.trim(),
        description: validatedData.description?.trim() || null,
        longDescription: validatedData.longDescription?.trim() || null,
        thumbnailUrl: validatedData.thumbnailUrl?.trim() || null,
        liveUrl: validatedData.liveUrl?.trim() || null,
        githubUrl: validatedData.githubUrl?.trim() || null,
        techStack: (validatedData.techStack || []).map((s) => s.trim()).filter(Boolean),
        featured: Boolean(validatedData.featured),
        sortOrder: validatedData.sortOrder ?? 1,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))

    revalidateProjectPaths(validatedData.slug.trim())
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteProject(id: string) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const existing = await db
      .select({ slug: projects.slug })
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1)

    await db.delete(projects).where(eq(projects.id, id))

    revalidateProjectPaths(existing[0]?.slug)
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function reorderProjects(items: { id: string; sortOrder: number }[]) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    if (items.length === 0) return { success: true }

    const queries = items.map((item) =>
      db
        .update(projects)
        .set({ sortOrder: item.sortOrder, updatedAt: new Date() })
        .where(eq(projects.id, item.id))
    )

    await db.batch(queries as [typeof queries[0], ...typeof queries])

    revalidateProjectPaths()
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
