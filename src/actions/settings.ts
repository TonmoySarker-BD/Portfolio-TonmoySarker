'use server'

import { db } from '@/db'
import { siteSettings } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'

export async function getSettings() {
  try {
    const data = await db.select().from(siteSettings)
    const settings = data.reduce((acc, curr) => {
      acc[curr.key] = curr.value
      return acc
    }, {} as Record<string, string | null>)
    
    return { success: true, data: settings }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getSetting(key: string) {
  try {
    const data = await db.select().from(siteSettings).where(eq(siteSettings.key, key))
    return { success: true, data: data[0]?.value || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function updateSetting(key: string, value: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, key))
    
    if (existing.length > 0) {
      await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, key))
    } else {
      await db.insert(siteSettings).values({ key, value })
    }
    
    revalidatePath('/', 'layout')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
