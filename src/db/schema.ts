import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  boolean, 
  integer, 
  timestamp, 
  json, 
  primaryKey, 
  uniqueIndex 
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: text('passwordHash'), // nullable for OAuth users
  emailVerified: timestamp('emailVerified', { mode: 'date' }),
  image: text('image'),
  role: varchar('role', { length: 20 }).default('admin'),
  createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow(),
});

export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 255 }).notNull(),
  provider: varchar('provider', { length: 255 }).notNull(),
  providerAccountId: varchar('providerAccountId', { length: 255 }).notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: varchar('token_type', { length: 255 }),
  scope: varchar('scope', { length: 255 }),
  id_token: text('id_token'),
  session_state: varchar('session_state', { length: 255 }),
}, (account) => ({
  unq: uniqueIndex('provider_providerAccountId_idx').on(account.provider, account.providerAccountId),
}));

export const verificationTokens = pgTable('verification_tokens', {
  identifier: varchar('identifier', { length: 255 }).notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
}, (vt) => ({
  compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
}));

export const profile = pgTable('profile', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }),
  title: varchar('title', { length: 255 }),
  bio: text('bio'),
  avatarUrl: text('avatarUrl'),
  location: varchar('location', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  githubUrl: text('githubUrl'),
  linkedinUrl: text('linkedinUrl'),
  twitterUrl: text('twitterUrl'),
  facebookUrl: text('facebookUrl'),
  websiteUrl: text('websiteUrl'),
  updatedAt: timestamp('updatedAt', { mode: 'date' }).defaultNow(),
});

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  longDescription: text('longDescription'),
  thumbnailUrl: text('thumbnailUrl'),
  liveUrl: text('liveUrl'),
  githubUrl: text('githubUrl'),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  techStack: json('techStack').default([] as unknown as any),
  featured: boolean('featured').default(false),
  sortOrder: integer('sortOrder').default(0),
  createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow(),
  updatedAt: timestamp('updatedAt', { mode: 'date' }).defaultNow(),
});

export const skillCategories = pgTable('skillCategories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  image: text('image'), // category image
  sortOrder: integer('sortOrder').default(0),
});

export const skills = pgTable('skills', {
  id: uuid('id').primaryKey().defaultRandom(),
  categoryId: uuid('categoryId').references(() => skillCategories.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  logoUrl: text('logoUrl'), // URL to skill logo/icon
  proficiency: integer('proficiency').default(80),
  sortOrder: integer('sortOrder').default(0),
});

export const experiences = pgTable('experiences', {
  id: uuid('id').primaryKey().defaultRandom(),
  company: varchar('company', { length: 255 }).notNull(),
  role: varchar('role', { length: 255 }).notNull(),
  description: text('description'),
  startDate: varchar('startDate', { length: 20 }).notNull(),
  endDate: varchar('endDate', { length: 20 }),
  isCurrent: boolean('isCurrent').default(false),
  logoUrl: text('logoUrl'),
  sortOrder: integer('sortOrder').default(0),
});

export const education = pgTable('education', {
  id: uuid('id').primaryKey().defaultRandom(),
  institution: varchar('institution', { length: 255 }).notNull(),
  degree: varchar('degree', { length: 255 }),
  field: varchar('field', { length: 255 }),
  startDate: varchar('startDate', { length: 20 }),
  endDate: varchar('endDate', { length: 20 }),
  description: text('description'),
  logoUrl: text('logoUrl'),
});

export const photos = pgTable('photos', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  alt: text('alt').notNull(),
  description: text('description'),
  imageUrl: text('imageUrl').notNull(),
  width: integer('width'),
  height: integer('height'),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tags: json('tags').default([] as unknown as any),
  featured: boolean('featured').default(false),
  sortOrder: integer('sortOrder').default(0),
  createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow(),
});

export const resumeVersions = pgTable('resume_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  fileName: varchar('fileName', { length: 255 }).notNull(),
  fileUrl: text('fileUrl').notNull(),
  fileSize: integer('fileSize'),
  version: integer('version').notNull(),
  isActive: boolean('isActive').default(false),
  uploadedAt: timestamp('uploadedAt', { mode: 'date' }).defaultNow(),
});

export const contactMessages = pgTable('contact_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 255 }),
  message: text('message').notNull(),
  isRead: boolean('isRead').default(false),
  createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  key: varchar('key', { length: 100 }).notNull().unique(),
  value: text('value'),
});

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));
