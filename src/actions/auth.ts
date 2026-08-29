'use server'

import { signIn, signOut } from '@/lib/auth'
import { loginSchema } from '@/lib/validations'
import { revalidatePath } from 'next/cache'

export async function loginWithCredentials(formData: unknown) {
  try {
    const validatedData = loginSchema.parse(formData)
    await signIn('credentials', {
      ...validatedData,
      redirect: false
    })
    
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function loginWithGitHub() {
  try {
    await signIn('github', { redirectTo: '/dashboard' })
    return { success: true }
  } catch (error) {
    if (error instanceof Error && error.name === 'RedirectError') throw error
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}

export async function logout() {
  try {
    await signOut({ redirectTo: '/' })
    return { success: true }
  } catch (error) {
    if (error instanceof Error && error.name === 'RedirectError') throw error
    return { success: false, error: (error instanceof Error ? error.message : "Unknown error") }
  }
}
