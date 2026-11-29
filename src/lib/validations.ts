import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  title: z.string().optional(),
  bio: z.string().optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  location: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  twitterUrl: z.string().url().optional().or(z.literal('')),
  facebookUrl: z.string().url().optional().or(z.literal('')),
  websiteUrl: z.string().url().optional().or(z.literal('')),
});

export const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional().nullable(),
  longDescription: z.string().optional().nullable(),
  thumbnailUrl: z.string().url().optional().or(z.literal('')).nullable(),
  liveUrl: z.string().url().optional().or(z.literal('')).nullable(),
  githubUrl: z.string().url().optional().or(z.literal('')).nullable(),
  techStack: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const skillCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional(),
  image: z.string().url().optional().or(z.literal('')),
  sortOrder: z.number().int().optional(),
});

export const skillSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().min(1, "Skill name is required"),
  description: z.string().optional(),
  logoUrl: z.string().url().optional().or(z.literal('')),
  proficiency: z.number().int().min(0).max(100).optional(),
  sortOrder: z.number().int().optional(),
});

export const experienceSchema = z.object({
  company: z.string().min(1, "Company is required"),
  role: z.string().min(1, "Professional title is required"),
  description: z.string().optional().nullable(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().optional(),
  logoUrl: z.string().url().optional().or(z.literal('')).nullable(),
  sortOrder: z.number().int().optional(),
  employmentType: z.string().optional().nullable(),
  companyUrl: z.string().url().optional().or(z.literal('')).nullable(),
  location: z.string().optional().nullable(),
  workType: z.enum(["Onsite", "Remote", "Hybrid", "Contractual"]).optional().or(z.literal('')).nullable(),
  techStack: z.array(z.string()).optional(),
});

export const educationSchema = z.object({
  institution: z.string().min(1, "Institution is required"),
  degree: z.string().min(1, "Degree is required"),
  field: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  logoUrl: z.string().url().optional().or(z.literal('')).nullable(),
  location: z.string().optional().nullable(),
  programType: z.string().optional().nullable(),
  coursework: z.array(z.string()).optional(),
  sortOrder: z.number().int().min(1).optional(),
});

export const photoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  alt: z.string().min(1, "Alt text is required"),
  description: z.string().optional(),
  imageUrl: z.string().url({ message: "Valid image URL is required" }),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters long"),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const siteSettingSchema = z.object({
  key: z.string().min(1, "Key is required"),
  value: z.string().optional(),
});
