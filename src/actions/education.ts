'use server'

import { db } from '@/db'
import { education, siteSettings } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { educationSchema } from '@/lib/validations'
import type { Education } from '@/types'

const EDU_META_KEY = 'education_extended_meta'

interface EducationExtendedMeta {
  location?: string | null
  programType?: string | null
  coursework?: string[]
  sortOrder?: number
}

async function getEducationMetaMap(): Promise<Record<string, EducationExtendedMeta>> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, EDU_META_KEY))
      .limit(1)
    if (!rows[0]?.value) return {}
    return JSON.parse(rows[0].value) as Record<string, EducationExtendedMeta>
  } catch {
    return {}
  }
}

async function saveEducationMetaMap(map: Record<string, EducationExtendedMeta>) {
  const value = JSON.stringify(map)
  const existing = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, EDU_META_KEY))
    .limit(1)
  if (existing.length > 0) {
    await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, EDU_META_KEY))
  } else {
    await db.insert(siteSettings).values({ key: EDU_META_KEY, value })
  }
}

function normalizeCoursework(items?: string[]): string[] {
  if (!Array.isArray(items)) return []
  return items.map((s) => s.trim()).filter(Boolean)
}

function revalidateEducationPaths() {
  revalidatePath('/')
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/education')
}

export async function getEducation(): Promise<{
  success: boolean
  data?: Education[]
  error?: string
}> {
  try {
    const [rows, metaMap] = await Promise.all([
      db.select().from(education).orderBy(desc(education.startDate)),
      getEducationMetaMap(),
    ])

    const enriched: Education[] = rows.map((row, idx) => {
      const savedMeta = metaMap[row.id]
      return {
        ...row,
        location: savedMeta?.location ?? '',
        programType: savedMeta?.programType ?? '',
        coursework: Array.isArray(savedMeta?.coursework) ? savedMeta.coursework : [],
        sortOrder:
          typeof savedMeta?.sortOrder === 'number' && savedMeta.sortOrder > 0
            ? savedMeta.sortOrder
            : idx + 1,
      }
    })

    enriched.sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999))

    return { success: true, data: enriched }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function createEducation(formData: unknown) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const validated = educationSchema.parse(formData)

    const inserted = await db
      .insert(education)
      .values({
        institution: validated.institution,
        degree: validated.degree,
        field: validated.field || null,
        startDate: validated.startDate || null,
        endDate: validated.endDate || null,
        description: validated.description || null,
        logoUrl: validated.logoUrl || null,
      })
      .returning({ id: education.id })

    const newId = inserted[0]?.id
    if (newId) {
      const metaMap = await getEducationMetaMap()
      const existingCount = Object.keys(metaMap).length
      metaMap[newId] = {
        location: validated.location?.trim() || '',
        programType: validated.programType?.trim() || '',
        coursework: normalizeCoursework(validated.coursework),
        sortOrder: validated.sortOrder ?? existingCount + 1,
      }
      await saveEducationMetaMap(metaMap)
    }

    revalidateEducationPaths()
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updateEducation(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const validated = educationSchema.parse(formData)

    await db
      .update(education)
      .set({
        institution: validated.institution,
        degree: validated.degree,
        field: validated.field || null,
        startDate: validated.startDate || null,
        endDate: validated.endDate || null,
        description: validated.description || null,
        logoUrl: validated.logoUrl || null,
      })
      .where(eq(education.id, id))

    const metaMap = await getEducationMetaMap()
    const prevSortOrder = metaMap[id]?.sortOrder ?? 1
    metaMap[id] = {
      location: validated.location?.trim() || '',
      programType: validated.programType?.trim() || '',
      coursework: normalizeCoursework(validated.coursework),
      sortOrder: validated.sortOrder ?? prevSortOrder,
    }
    await saveEducationMetaMap(metaMap)

    revalidateEducationPaths()
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function deleteEducation(id: string) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    await db.delete(education).where(eq(education.id, id))

    const metaMap = await getEducationMetaMap()
    if (id in metaMap) {
      delete metaMap[id]
      await saveEducationMetaMap(metaMap)
    }

    revalidateEducationPaths()
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function reorderEducation(items: { id: string; sortOrder: number }[]) {
  try {
    const session = await auth()
    if (!session?.user) throw new Error('Unauthorized')

    const metaMap = await getEducationMetaMap()
    for (const item of items) {
      metaMap[item.id] = {
        ...metaMap[item.id],
        sortOrder: item.sortOrder,
      }
    }
    await saveEducationMetaMap(metaMap)

    revalidateEducationPaths()
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
