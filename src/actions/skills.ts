'use server'

import { db } from '@/db'
import { skills, skillCategories } from '@/db/schema'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { skillSchema, skillCategorySchema } from '@/lib/validations'

/* ─────────────────────────────────────────────────────────────
   SKILL CATEGORIES
───────────────────────────────────────────────────────────── */

export async function getSkillCategories() {
  try {
    const data = await db
      .select()
      .from(skillCategories)
      .orderBy(asc(skillCategories.sortOrder), asc(skillCategories.id))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function createSkillCategory(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = skillCategorySchema.parse(formData)
    await db.insert(skillCategories).values(validatedData)
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updateSkillCategory(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = skillCategorySchema.parse(formData)
    await db.update(skillCategories).set(validatedData).where(eq(skillCategories.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteSkillCategory(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.delete(skillCategories).where(eq(skillCategories.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function reorderSkillCategories(items: { id: string, sortOrder: number }[]) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await Promise.all(
      items.map((item) =>
        db
          .update(skillCategories)
          .set({ sortOrder: item.sortOrder })
          .where(eq(skillCategories.id, item.id))
      )
    )
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

/* ─────────────────────────────────────────────────────────────
   SKILLS
───────────────────────────────────────────────────────────── */

export async function getSkills() {
  try {
    const data = await db
      .select()
      .from(skills)
      .orderBy(asc(skills.sortOrder), asc(skills.id))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getSkillsByCategory() {
  try {
    // Fetch all categories and skills, returning a grouped structure.
    const allCategories = await db
      .select()
      .from(skillCategories)
      .orderBy(asc(skillCategories.sortOrder), asc(skillCategories.id))
    const allSkills = await db
      .select()
      .from(skills)
      .orderBy(asc(skills.sortOrder), asc(skills.id))
    
    // Group skills by categoryId
    const grouped = allCategories.map(category => {
      return {
        category,
        skills: allSkills.filter(skill => skill.categoryId === category.id)
      }
    })
    
    return { success: true, data: grouped }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function createSkill(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = skillSchema.parse(formData)
    await db.insert(skills).values(validatedData)
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updateSkill(id: string, formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = skillSchema.parse(formData)
    await db.update(skills).set(validatedData).where(eq(skills.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteSkill(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.delete(skills).where(eq(skills.id, id))
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function reorderSkills(items: { id: string, sortOrder: number }[]) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await Promise.all(
      items.map((item) =>
        db
          .update(skills)
          .set({ sortOrder: item.sortOrder })
          .where(eq(skills.id, item.id))
      )
    )
    
    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/skills')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
