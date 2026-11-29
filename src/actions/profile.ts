'use server'

import { db } from '@/db'
import { profile, siteSettings, experiences, projects, skills, skillCategories } from '@/db/schema'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { profileSchema } from '@/lib/validations'
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_ABOUT_CONFIG,
  DEFAULT_CONTACT_SOCIAL_CONFIG,
  calculateExperienceStats,
  type HeroConfig,
  type HeroDynamicStats,
  type AboutConfig,
  type ContactSocialConfig,
  type SocialLinkItem,
} from '@/lib/portfolio-config'
import type { SkillGroup } from '@/types'

const HERO_SETTING_KEY = 'hero_config'
const ABOUT_SETTING_KEY = 'about_config'
const CONTACT_SOCIAL_SETTING_KEY = 'contact_social_config'

async function getRawSetting(key: string): Promise<string | null> {
  const rows = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1)
  return rows[0]?.value ?? null
}

async function upsertRawSetting(key: string, value: string) {
  const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1)
  if (existing.length > 0) {
    await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, key))
  } else {
    await db.insert(siteSettings).values({ key, value })
  }
}

function splitFullName(fullName?: string | null): { firstName: string; lastName: string } {
  const trimmed = (fullName || '').trim()
  if (!trimmed) {
    return { firstName: '', lastName: '' }
  }
  const parts = trimmed.split(/\s+/)
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ') || '',
  }
}

/* ─────────────────────────────────────────────────────────────
   LEGACY PROFILE ACTIONS (kept for compatibility)
───────────────────────────────────────────────────────────── */

export async function getProfile() {
  try {
    const data = await db.select().from(profile).limit(1)
    return { success: true, data: data[0] || null }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : 'Unknown error') }
  }
}

export async function updateProfile(formData: unknown) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const validatedData = profileSchema.parse(formData)

    const existing = await db.select().from(profile).limit(1)
    if (existing.length > 0) {
      await db.update(profile).set({ ...validatedData, updatedAt: new Date() }).where(eq(profile.id, existing[0].id))
    } else {
      await db.insert(profile).values({ ...validatedData })
    }

    revalidatePath('/')
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    return { success: false, error: (error instanceof Error ? error.message : 'Unknown error') }
  }
}

/* ─────────────────────────────────────────────────────────────
   1. HERO CONFIG & DYNAMIC STATS
───────────────────────────────────────────────────────────── */

export async function getHeroSectionData(): Promise<{
  success: boolean
  data?: {
    hero: HeroConfig
    stats: HeroDynamicStats
    skillGroups: SkillGroup[]
    location: string | null
  }
  error?: string
}> {
  try {
    const [
      heroJson,
      contactJson,
      profileRows,
      expRows,
      projectRows,
      catRows,
      skillRows,
    ] = await Promise.all([
      getRawSetting(HERO_SETTING_KEY),
      getRawSetting(CONTACT_SOCIAL_SETTING_KEY),
      db.select().from(profile).limit(1),
      db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
      db.select().from(projects).orderBy(asc(projects.sortOrder)),
      db.select().from(skillCategories).orderBy(asc(skillCategories.sortOrder), asc(skillCategories.id)),
      db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.id)),
    ])

    const p = profileRows[0] || null
    const nameSplit = splitFullName(p?.name)

    let hero: HeroConfig = {
      firstName: nameSplit.firstName,
      lastName: nameSplit.lastName,
      title: p?.title || DEFAULT_HERO_CONFIG.title,
      description: p?.bio || DEFAULT_HERO_CONFIG.description,
      heroImage: p?.avatarUrl || DEFAULT_HERO_CONFIG.heroImage,
    }

    if (heroJson) {
      try {
        const parsed = JSON.parse(heroJson) as Partial<HeroConfig>
        hero = {
          firstName: parsed.firstName ?? hero.firstName,
          lastName: parsed.lastName ?? hero.lastName,
          title: parsed.title ?? hero.title,
          description: parsed.description ?? hero.description,
          heroImage: parsed.heroImage ?? hero.heroImage,
        }
      } catch {
        // use fallback from profile
      }
    }

    let location: string | null = p?.location || null
    if (contactJson) {
      try {
        const parsedContact = JSON.parse(contactJson) as Partial<ContactSocialConfig>
        if (parsedContact.location !== undefined) {
          location = parsedContact.location || null
        }
      } catch {
        // ignore
      }
    }

    // Dynamic Stats calculation from DB tables
    const expCalc = calculateExperienceStats(expRows)
    const rawProjectsCount = projectRows.length
    const rawTechCount = skillRows.length

    const stats: HeroDynamicStats = {
      experienceYears: expCalc.formattedYears,
      projectsCount: rawProjectsCount > 0 ? `${rawProjectsCount}+` : '0',
      techCount: rawTechCount > 0 ? `${rawTechCount}+` : '0',
      rawExperienceMonths: expCalc.totalMonths,
      rawProjectsCount,
      rawTechCount,
    }

    const skillGroups: SkillGroup[] = catRows.map((category) => ({
      category,
      skills: skillRows.filter((s) => s.categoryId === category.id),
    }))

    return {
      success: true,
      data: {
        hero,
        stats,
        skillGroups,
        location,
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updateHeroConfig(input: HeroConfig) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const cleanConfig: HeroConfig = {
      firstName: (input.firstName || '').trim(),
      lastName: (input.lastName || '').trim(),
      title: (input.title || '').trim(),
      description: (input.description || '').trim(),
      heroImage: (input.heroImage || '').trim(),
    }

    await upsertRawSetting(HERO_SETTING_KEY, JSON.stringify(cleanConfig))

    // Also keep profile table in sync
    const fullName = [cleanConfig.firstName, cleanConfig.lastName].filter(Boolean).join(' ')
    const existing = await db.select().from(profile).limit(1)
    if (existing.length > 0) {
      await db
        .update(profile)
        .set({
          name: fullName,
          title: cleanConfig.title,
          bio: cleanConfig.description,
          avatarUrl: cleanConfig.heroImage,
          updatedAt: new Date(),
        })
        .where(eq(profile.id, existing[0].id))
    } else {
      await db.insert(profile).values({
        name: fullName,
        title: cleanConfig.title,
        bio: cleanConfig.description,
        avatarUrl: cleanConfig.heroImage,
      })
    }

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/profile')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   2. ABOUT ME CONFIG
───────────────────────────────────────────────────────────── */

export async function getAboutConfig(): Promise<{
  success: boolean
  data?: AboutConfig
  error?: string
}> {
  try {
    const [aboutJson, profileRows] = await Promise.all([
      getRawSetting(ABOUT_SETTING_KEY),
      db.select().from(profile).limit(1),
    ])

    const p = profileRows[0] || null
    const nameSplit = splitFullName(p?.name)

    let config: AboutConfig = {
      aboutImage: p?.avatarUrl || DEFAULT_ABOUT_CONFIG.aboutImage,
      firstName: nameSplit.firstName || DEFAULT_ABOUT_CONFIG.firstName,
      lastName: nameSplit.lastName || DEFAULT_ABOUT_CONFIG.lastName,
      title: p?.title || DEFAULT_ABOUT_CONFIG.title,
      description: p?.bio || DEFAULT_ABOUT_CONFIG.description,
      location: p?.location || DEFAULT_ABOUT_CONFIG.location,
      highlights: DEFAULT_ABOUT_CONFIG.highlights,
    }

    if (aboutJson) {
      try {
        const parsed = JSON.parse(aboutJson) as Partial<AboutConfig>
        config = {
          aboutImage: parsed.aboutImage ?? config.aboutImage,
          firstName: parsed.firstName ?? config.firstName,
          lastName: parsed.lastName ?? config.lastName,
          title: parsed.title ?? config.title,
          description: parsed.description ?? config.description,
          location: parsed.location ?? config.location,
          highlights: Array.isArray(parsed.highlights)
            ? parsed.highlights
            : config.highlights,
        }
      } catch {
        // use fallback
      }
    }

    return { success: true, data: config }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updateAboutConfig(input: AboutConfig) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const cleanConfig: AboutConfig = {
      aboutImage: (input.aboutImage || '').trim(),
      firstName: (input.firstName || '').trim(),
      lastName: (input.lastName || '').trim(),
      title: (input.title || '').trim(),
      description: (input.description || '').trim(),
      location: (input.location || '').trim(),
      highlights: (input.highlights || []).map((h, i) => ({
        id: h.id || `hl-${i + 1}`,
        icon: h.icon || 'Code2',
        key: (h.key || '').trim(),
        value: (h.value || '').trim(),
      })),
    }

    await upsertRawSetting(ABOUT_SETTING_KEY, JSON.stringify(cleanConfig))

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/about')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   3. CONTACT & SOCIAL CONFIG
───────────────────────────────────────────────────────────── */

export async function getContactSocialConfig(): Promise<{
  success: boolean
  data?: ContactSocialConfig
  error?: string
}> {
  try {
    const [contactJson, profileRows] = await Promise.all([
      getRawSetting(CONTACT_SOCIAL_SETTING_KEY),
      db.select().from(profile).limit(1),
    ])

    const p = profileRows[0] || null

    const seededSocials: SocialLinkItem[] = []
    if (p?.githubUrl) {
      seededSocials.push({
        id: 'soc-github',
        name: 'GitHub',
        url: p.githubUrl,
        iconType: 'lucide',
        iconName: 'Github',
        customLogoUrl: '',
        iconSize: 18,
      })
    }
    if (p?.linkedinUrl) {
      seededSocials.push({
        id: 'soc-linkedin',
        name: 'LinkedIn',
        url: p.linkedinUrl,
        iconType: 'lucide',
        iconName: 'Linkedin',
        customLogoUrl: '',
        iconSize: 18,
      })
    }
    if (p?.twitterUrl) {
      seededSocials.push({
        id: 'soc-twitter',
        name: 'Twitter',
        url: p.twitterUrl,
        iconType: 'lucide',
        iconName: 'Twitter',
        customLogoUrl: '',
        iconSize: 18,
      })
    }
    if (p?.facebookUrl) {
      seededSocials.push({
        id: 'soc-facebook',
        name: 'Facebook',
        url: p.facebookUrl,
        iconType: 'lucide',
        iconName: 'Facebook',
        customLogoUrl: '',
        iconSize: 18,
      })
    }
    if (p?.websiteUrl) {
      seededSocials.push({
        id: 'soc-website',
        name: 'Website',
        url: p.websiteUrl,
        iconType: 'lucide',
        iconName: 'Globe',
        customLogoUrl: '',
        iconSize: 18,
      })
    }

    let config: ContactSocialConfig = {
      email: p?.email || DEFAULT_CONTACT_SOCIAL_CONFIG.email,
      phone: p?.phone || DEFAULT_CONTACT_SOCIAL_CONFIG.phone,
      location: p?.location || DEFAULT_CONTACT_SOCIAL_CONFIG.location,
      socials:
        seededSocials.length > 0
          ? seededSocials
          : DEFAULT_CONTACT_SOCIAL_CONFIG.socials,
    }

    if (contactJson) {
      try {
        const parsed = JSON.parse(contactJson) as Partial<ContactSocialConfig>
        config = {
          email: parsed.email ?? config.email,
          phone: parsed.phone ?? config.phone,
          location: parsed.location ?? config.location,
          socials: Array.isArray(parsed.socials) ? parsed.socials : config.socials,
        }
      } catch {
        // use fallback
      }
    }

    return { success: true, data: config }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function updateContactSocialConfig(input: ContactSocialConfig) {
  try {
    const session = await auth()
    if (!session) throw new Error('Unauthorized')

    const cleanConfig: ContactSocialConfig = {
      email: (input.email || '').trim(),
      phone: (input.phone || '').trim(),
      location: (input.location || '').trim(),
      socials: (input.socials || [])
        .filter((s) => (s.name || '').trim() || (s.url || '').trim())
        .map((s, idx) => ({
          id: s.id || `soc-${idx + 1}`,
          name: (s.name || '').trim() || 'Social',
          url: (s.url || '').trim(),
          iconType: s.iconType === 'custom' ? 'custom' : 'lucide',
          iconName: s.iconName || 'Globe',
          customLogoUrl: (s.customLogoUrl || '').trim(),
          iconSize: Math.max(12, Math.min(48, Number(s.iconSize) || 18)),
        })),
    }

    await upsertRawSetting(CONTACT_SOCIAL_SETTING_KEY, JSON.stringify(cleanConfig))

    // Also sync primary fields back to profile table for backwards compatibility
    const findUrl = (keyword: string) =>
      cleanConfig.socials.find(
        (s) =>
          s.name.toLowerCase().includes(keyword) ||
          s.iconName.toLowerCase().includes(keyword)
      )?.url || ''

    const existing = await db.select().from(profile).limit(1)
    if (existing.length > 0) {
      await db
        .update(profile)
        .set({
          email: cleanConfig.email,
          phone: cleanConfig.phone,
          location: cleanConfig.location,
          githubUrl: findUrl('github'),
          linkedinUrl: findUrl('linkedin'),
          twitterUrl: findUrl('twitter'),
          facebookUrl: findUrl('facebook'),
          websiteUrl: findUrl('globe') || findUrl('website'),
          updatedAt: new Date(),
        })
        .where(eq(profile.id, existing[0].id))
    }

    revalidatePath('/')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/contact-social')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
