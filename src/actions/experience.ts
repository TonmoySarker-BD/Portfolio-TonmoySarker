'use server'

import { db } from '@/db'
import { experiences, siteSettings } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { experienceSchema } from '@/lib/validations'
import type { Experience, WorkType } from '@/types'

const EXP_META_KEY = 'experience_extended_meta'

interface ExperienceExtendedMeta {
  employmentType?: string | null
  companyUrl?: string | null
  location?: string | null
  workType?: WorkType | string | null
  techStack?: string[]
}

const DEFAULT_COMPANY_FALLBACKS: Record<string, ExperienceExtendedMeta> = {
  'Cansoft Technology': {
    employmentType: 'Full-Time',
    companyUrl: '',
    location: 'Bogura, Bangladesh',
    workType: 'Onsite',
    techStack: [
      'Next.js',
      'React',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'NeonDB',
      'Tailwind CSS',
      'REST API',
      'Docker',
      'Git',
    ],
  },
  Freelance: {
    employmentType: 'Contract',
    companyUrl: '',
    location: 'Global Clients',
    workType: 'Remote',
    techStack: [
      'React',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'JavaScript',
      'HTML/CSS',
      'Git',
    ],
  },
}

async function getExperienceMetaMap(): Promise<Record<string, ExperienceExtendedMeta>> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, EXP_META_KEY))
      .limit(1)
    if (!rows[0]?.value) return {}
    return JSON.parse(rows[0].value) as Record<string, ExperienceExtendedMeta>
  } catch {
    return {}
  }
}

async function saveExperienceMetaMap(map: Record<string, ExperienceExtendedMeta>) {
  const value = JSON.stringify(map)
  const existing = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, EXP_META_KEY))
    .limit(1)
  if (existing.length > 0) {
    await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, EXP_META_KEY))
  } else {
    await db.insert(siteSettings).values({ key: EXP_META_KEY, value })
  }
}

export async function getExperiences(): Promise<{
  success: boolean
  data?: Experience[]
  error?: string
}> {
  try {
    const [rows, metaMap] = await Promise.all([
      db.select().from(experiences).orderBy(desc(experiences.sortOrder), desc(experiences.id)),
      getExperienceMetaMap(),
    ])

    const total = rows.length
    const enriched: Experience[] = rows.map((row, idx) => {
      const savedMeta = metaMap[row.id]
      const fallbackMeta = DEFAULT_COMPANY_FALLBACKS[row.company] || {
        employmentType: 'Full-Time',
        companyUrl: '',
        location: 'Remote',
        workType: 'Remote',
        techStack: [],
      }

      return {
        ...row,
        sortOrder: row.sortOrder && row.sortOrder > 0 ? row.sortOrder : total - idx,
        employmentType: savedMeta?.employmentType ?? fallbackMeta.employmentType ?? 'Full-Time',
        companyUrl: savedMeta?.companyUrl ?? fallbackMeta.companyUrl ?? '',
        location: savedMeta?.location ?? fallbackMeta.location ?? '',
        workType: savedMeta?.workType ?? fallbackMeta.workType ?? 'Onsite',
        techStack: savedMeta?.techStack ?? fallbackMeta.techStack ?? [],
      }
    })

    return { success: true, data: enriched }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function createExperience(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validated = experienceSchema.parse(formData)

    const inserted = await db
      .insert(experiences)
      .values({
        company: validated.company,
        role: validated.role,
        description: validated.description || null,
        startDate: validated.startDate,
        endDate: validated.isCurrent ? null : validated.endDate || null,
        isCurrent: Boolean(validated.isCurrent),
        logoUrl: validated.logoUrl || null,
        sortOrder: validated.sortOrder ?? 1,
      })
      .returning({ id: experiences.id })

    const newId = inserted[0]?.id
    if (newId) {
      const metaMap = await getExperienceMetaMap()
      metaMap[newId] = {
        employmentType: validated.employmentType || 'Full-Time',
        companyUrl: validated.companyUrl || '',
        location: validated.location || '',
        workType: validated.workType || 'Onsite',
        techStack: validated.techStack || [],
      }
      await saveExperienceMetaMap(metaMap)
    }

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/experience')
    revalidatePath('/dashboard/profile')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updateExperience(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validated = experienceSchema.parse(formData)

    await db
      .update(experiences)
      .set({
        company: validated.company,
        role: validated.role,
        description: validated.description || null,
        startDate: validated.startDate,
        endDate: validated.isCurrent ? null : validated.endDate || null,
        isCurrent: Boolean(validated.isCurrent),
        logoUrl: validated.logoUrl || null,
        sortOrder: validated.sortOrder ?? 1,
      })
      .where(eq(experiences.id, id))

    const metaMap = await getExperienceMetaMap()
    metaMap[id] = {
      employmentType: validated.employmentType || 'Full-Time',
      companyUrl: validated.companyUrl || '',
      location: validated.location || '',
      workType: validated.workType || 'Onsite',
      techStack: validated.techStack || [],
    }
    await saveExperienceMetaMap(metaMap)

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/experience')
    revalidatePath('/dashboard/profile')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function deleteExperience(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.delete(experiences).where(eq(experiences.id, id))

    const metaMap = await getExperienceMetaMap()
    if (id in metaMap) {
      delete metaMap[id]
      await saveExperienceMetaMap(metaMap)
    }

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/experience')
    revalidatePath('/dashboard/profile')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function reorderExperiences(items: { id: string; sortOrder: number }[]) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await Promise.all(
      items.map((item) =>
        db
          .update(experiences)
          .set({ sortOrder: item.sortOrder })
          .where(eq(experiences.id, item.id))
      )
    )

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/experience')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
