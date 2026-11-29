import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import bcrypt from 'bcryptjs';

// Load env
// Node 24 will handle env loading directly via --env-file=.env

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function seed() {
  console.log('🌱 Seeding database...');

  // 1. Create admin user (override via SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD env vars)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'change-me-immediately';
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.warn('⚠️  SEED_ADMIN_PASSWORD is not set; using temporary fallback password. Change it after first login.');
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await db.insert(schema.users).values({
    name: 'Tonmoy Sarker',
    email: adminEmail,
    passwordHash,
    role: 'admin',
    emailVerified: new Date(),
  }).onConflictDoNothing().returning();
  console.log('✅ Admin user created');

  // 2. Seed profile
  await db.insert(schema.profile).values({
    name: 'Tonmoy Sarker',
    title: 'Software Programmer at Cansoft Technology',
    bio: 'Passionate Full Stack Developer with expertise in building modern web applications. I specialize in React, Next.js, Node.js, and PostgreSQL, crafting scalable and performant solutions. Currently working at Cansoft Technology, I bring ideas to life through clean code and thoughtful design.',
    location: 'Bogura, Rajshahi, Bangladesh',
    email: process.env.ADMIN_EMAIL || 'contact@example.com',
    githubUrl: 'https://github.com/TonmoySarker-BD',
    linkedinUrl: 'https://linkedin.com/in/tonmoysarkerbd',
    twitterUrl: 'https://twitter.com/tonmoysarkerbd',
    facebookUrl: 'https://facebook.com/tonmoysarkerbd',
    websiteUrl: 'https://tonmoysarker.com',
  }).onConflictDoNothing();
  console.log('✅ Profile seeded');

  // 3. Seed skill categories and skills
  const categories = [
    { name: 'Frontend', description: 'Client-side & UI architecture', sortOrder: 1 },
    { name: 'Backend', description: 'Server-side runtimes & RESTful APIs', sortOrder: 2 },
    { name: 'Database', description: 'Relational & NoSQL database management', sortOrder: 3 },
    { name: 'Tools', description: 'Development tooling, CI/CD & Cloud', sortOrder: 4 },
  ];
  
  const insertedCategories = await db.insert(schema.skillCategories).values(categories).returning();
  
  const catMap = insertedCategories.reduce((acc, cat) => {
    acc[cat.name] = cat.id;
    return acc;
  }, {} as Record<string, string>);

  const skillsData = [
    // Frontend
    { name: 'React', categoryId: catMap['Frontend'], logoUrl: '', proficiency: 90, sortOrder: 1 },
    { name: 'Next.js', categoryId: catMap['Frontend'], logoUrl: '', proficiency: 85, sortOrder: 2 },
    { name: 'TypeScript', categoryId: catMap['Frontend'], logoUrl: '', proficiency: 85, sortOrder: 3 },
    { name: 'Tailwind CSS', categoryId: catMap['Frontend'], logoUrl: '', proficiency: 90, sortOrder: 4 },
    { name: 'HTML/CSS', categoryId: catMap['Frontend'], logoUrl: '', proficiency: 95, sortOrder: 5 },
    // Backend
    { name: 'Node.js', categoryId: catMap['Backend'], logoUrl: '', proficiency: 88, sortOrder: 1 },
    { name: 'Express.js', categoryId: catMap['Backend'], logoUrl: '', proficiency: 85, sortOrder: 2 },
    { name: 'Nest.js', categoryId: catMap['Backend'], logoUrl: '', proficiency: 75, sortOrder: 3 },
    { name: 'REST API', categoryId: catMap['Backend'], logoUrl: '', proficiency: 90, sortOrder: 4 },
    // Database
    { name: 'PostgreSQL', categoryId: catMap['Database'], logoUrl: '', proficiency: 82, sortOrder: 1 },
    { name: 'MongoDB', categoryId: catMap['Database'], logoUrl: '', proficiency: 85, sortOrder: 2 },
    { name: 'Mongoose', categoryId: catMap['Database'], logoUrl: '', proficiency: 83, sortOrder: 3 },
    { name: 'Firebase', categoryId: catMap['Database'], logoUrl: '', proficiency: 78, sortOrder: 4 },
    // Tools
    { name: 'Git', categoryId: catMap['Tools'], logoUrl: '', proficiency: 88, sortOrder: 1 },
    { name: 'Docker', categoryId: catMap['Tools'], logoUrl: '', proficiency: 70, sortOrder: 2 },
    { name: 'VS Code', categoryId: catMap['Tools'], logoUrl: '', proficiency: 95, sortOrder: 3 },
    { name: 'Linux', categoryId: catMap['Tools'], logoUrl: '', proficiency: 75, sortOrder: 4 },
  ];
  await db.insert(schema.skills).values(skillsData);
  console.log('✅ Skills seeded');

  // 4. Seed experience
  await db.insert(schema.experiences).values([
    {
      company: 'Cansoft Technology',
      role: 'Software Programmer',
      description: 'Developing and maintaining web applications using React, Next.js, Node.js, and PostgreSQL. Building scalable solutions and implementing modern development practices.',
      startDate: '2024-01',
      isCurrent: true,
      sortOrder: 1,
    },
    {
      company: 'Freelance',
      role: 'Full Stack Developer',
      description: 'Built custom web applications for clients using the MERN stack. Delivered 20+ projects including e-commerce platforms, portfolio websites, and management systems.',
      startDate: '2022-01',
      endDate: '2023-12',
      isCurrent: false,
      sortOrder: 2,
    },
  ]).onConflictDoNothing();
  console.log('✅ Experience seeded');

  // 5. Seed education
  await db.insert(schema.education).values([
    {
      institution: 'Bogura Polytechnic Institute',
      degree: 'Diploma in Engineering',
      field: 'Computer Science & Technology',
      startDate: '2019',
      endDate: '2023',
      description: 'Studied computer science fundamentals, programming, database management, and web development.',
    },
  ]).onConflictDoNothing();
  console.log('✅ Education seeded');

  // 6. Seed sample projects
  await db.insert(schema.projects).values([
    {
      title: 'Portfolio Website',
      slug: 'portfolio-website',
      description: 'My personal portfolio website built with Next.js 16, NeonDB, and Tailwind CSS with a full CMS dashboard.',
      longDescription: 'A dynamic portfolio with CMS-style admin dashboard. Features include project management, photo gallery with SEO, resume version management, contact form with email notifications, and full authentication.',
      techStack: JSON.stringify(['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS', 'Drizzle ORM']),
      featured: true,
      liveUrl: 'https://tonmoysarker.com',
      githubUrl: 'https://github.com/TonmoySarker-BD/Portfolio-TonmoySarker.com',
      sortOrder: 1,
    },
  ]).onConflictDoNothing();
  console.log('✅ Projects seeded');

  // 7. Seed site settings
  const settingsData = [
    { key: 'siteTitle', value: 'Tonmoy Sarker | Software Programmer' },
    { key: 'siteDescription', value: 'Professional portfolio of Tonmoy Sarker - Software Programmer at Cansoft Technology specializing in React, Next.js, Node.js, and PostgreSQL.' },
    { key: 'googleAnalyticsId', value: '' },
    { key: 'googleSearchConsoleId', value: '' },
  ];
  for (const setting of settingsData) {
    await db.insert(schema.siteSettings).values(setting).onConflictDoNothing();
  }
  console.log('✅ Settings seeded');

  console.log('🎉 Database seeded successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
