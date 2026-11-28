import { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import * as schema from '../db/schema';

export type User = InferSelectModel<typeof schema.users>;
export type NewUser = InferInsertModel<typeof schema.users>;

export type Account = InferSelectModel<typeof schema.accounts>;
export type NewAccount = InferInsertModel<typeof schema.accounts>;

export type Profile = InferSelectModel<typeof schema.profile>;
export type NewProfile = InferInsertModel<typeof schema.profile>;

export type Project = InferSelectModel<typeof schema.projects>;
export type NewProject = InferInsertModel<typeof schema.projects>;

export type SkillCategory = InferSelectModel<typeof schema.skillCategories>;
export type NewSkillCategory = InferInsertModel<typeof schema.skillCategories>;

export type Skill = InferSelectModel<typeof schema.skills>;
export type NewSkill = InferInsertModel<typeof schema.skills>;

export type SkillGroup = {
  category: SkillCategory;
  skills: Skill[];
};

export type ExperienceRow = InferSelectModel<typeof schema.experiences>;
export type NewExperience = InferInsertModel<typeof schema.experiences>;

export type WorkType = 'Onsite' | 'Remote' | 'Hybrid' | 'Contractual';

export type Experience = ExperienceRow & {
  employmentType?: string | null;
  companyUrl?: string | null;
  location?: string | null;
  workType?: WorkType | string | null;
  techStack?: string[];
};

export type EducationRow = InferSelectModel<typeof schema.education>;
export type NewEducation = InferInsertModel<typeof schema.education>;

export type Education = EducationRow & {
  location?: string | null;
  programType?: string | null;
  coursework?: string[];
  sortOrder?: number;
};

export type Photo = InferSelectModel<typeof schema.photos>;
export type NewPhoto = InferInsertModel<typeof schema.photos>;

export type ResumeVersion = InferSelectModel<typeof schema.resumeVersions>;
export type NewResumeVersion = InferInsertModel<typeof schema.resumeVersions>;

export type ContactMessage = InferSelectModel<typeof schema.contactMessages>;
export type NewContactMessage = InferInsertModel<typeof schema.contactMessages>;

export type SiteSetting = InferSelectModel<typeof schema.siteSettings>;
export type NewSiteSetting = InferInsertModel<typeof schema.siteSettings>;
