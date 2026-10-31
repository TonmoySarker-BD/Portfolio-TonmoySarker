'use server'

import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { revalidatePath } from 'next/cache'

export async function loginWithCredentials(data: { email: string; password: string }) {
  try {
    if (!process.env.DEV_ADMIN_EMAIL || !process.env.DEV_ADMIN_PASSWORD) {
      return {
        success: false,
        error: 'Credentials login is not configured on the server.',
      }
    }

    await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === 'CredentialsSignin') {
        return { success: false, error: 'Invalid email or password.' }
      }
      return { success: false, error: 'Authentication failed. Please try again.' }
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Invalid email or password.',
    }
  }
}

export async function loginWithGitHub() {
  await signIn('github', { redirectTo: '/dashboard' })
}

export async function logout() {
  await signOut({ redirectTo: '/login' })
}
