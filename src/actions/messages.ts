'use server'

import { db } from '@/db'
import { contactMessages } from '@/db/schema'
import { eq, count, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { contactMessageSchema } from '@/lib/validations'
import { sendContactNotification } from '@/lib/resend'
import { checkRateLimit } from '@/lib/rate-limit'

export async function getMessages() {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const data = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function getUnreadCount() {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const result = await db.select({ count: count() }).from(contactMessages).where(eq(contactMessages.isRead, false))
    return { success: true, data: result[0].count }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function sendMessage(formData: unknown) {
  try {
    const headerList = await headers()
    const ip =
      headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      headerList.get('x-real-ip') ||
      headerList.get('cf-connecting-ip') ||
      '127.0.0.1'

    const rateLimit = checkRateLimit(`contact:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 })
    if (!rateLimit.success) {
      return {
        success: false,
        error: `Too many messages sent. Please wait ${rateLimit.reset} seconds before trying again.`
      }
    }

    const validatedData = contactMessageSchema.parse(formData)
    
    await db.insert(contactMessages).values(validatedData)
    
    await sendContactNotification({
      name: validatedData.name,
      email: validatedData.email,
      subject: validatedData.subject || 'New Contact Message',
      message: validatedData.message
    })
    
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function markAsRead(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.update(contactMessages).set({ isRead: true }).where(eq(contactMessages.id, id))
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function markAsUnread(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.update(contactMessages).set({ isRead: false }).where(eq(contactMessages.id, id))
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function deleteMessage(id: string) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    await db.delete(contactMessages).where(eq(contactMessages.id, id))
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
