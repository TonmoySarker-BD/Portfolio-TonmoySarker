import React from "react";
import Image from "next/image";
import {
  Code2,
  Briefcase,
  GraduationCap,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Globe,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Terminal,
  Cpu,
  Database,
  Server,
  Layout,
  Layers,
  Sparkles,
  Zap,
  Award,
  BookOpen,
  Compass,
  Flame,
  Heart,
  Lightbulb,
  Rocket,
  Shield,
  Star,
  Target,
  Trophy,
  User,
  Users,
  Wrench,
  MessageCircle,
  Send,
   Twitch,
  Dribbble,
  Figma,
  Slack,
  GitBranch,
  Cloud,
  Smartphone,
  Monitor,
  CheckCircle2,
  Clock,
  Calendar,
  Building2,
  FolderGit2,
  Link as LinkIcon,
   Share2,
  type LucideIcon,
} from "lucide-react";
import type { Experience } from "@/types";

/* ─────────────────────────────────────────────────────────────
   TYPES
───────────────────────────────────────────────────────────── */

export interface HeroConfig {
  firstName: string;
  lastName: string;
  title: string;
  description: string;
  heroImage: string;
}

export interface HeroDynamicStats {
  experienceYears: string;
  projectsCount: string;
  techCount: string;
  rawExperienceMonths: number;
  rawProjectsCount: number;
  rawTechCount: number;
}

export interface AboutHighlightCard {
  id: string;
  icon: string;
  key: string;
  value: string;
}

export interface AboutConfig {
  aboutImage: string;
  firstName: string;
  lastName: string;
  title: string;
  description: string;
  location: string;
  highlights: AboutHighlightCard[];
}

export interface SocialLinkItem {
  id: string;
  name: string;
  url: string;
  iconType: "lucide" | "custom";
  iconName: string;
  customLogoUrl: string;
  iconSize: number;
}

export interface ContactSocialConfig {
  email: string;
  phone: string;
  location: string;
  socials: SocialLinkItem[];
}

/* ─────────────────────────────────────────────────────────────
   LUCIDE ICON REGISTRY
───────────────────────────────────────────────────────────── */

export const LUCIDE_ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Briefcase,
  GraduationCap,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Globe,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Terminal,
  Cpu,
  Database,
  Server,
  Layout,
  Layers,
  Sparkles,
  Zap,
  Award,
  BookOpen,
  Compass,
  Flame,
  Heart,
  Lightbulb,
  Rocket,
  Shield,
  Star,
  Target,
  Trophy,
  User,
  Users,
  Wrench,
  MessageCircle,
  Send,
  Twitch,
  Dribbble,
  Figma,
  Slack,
  GitBranch,
  Cloud,
  Smartphone,
  Monitor,
  CheckCircle2,
  Clock,
  Calendar,
  Building2,
  FolderGit2,
  LinkIcon,
  Share2,
};

export const LUCIDE_ICON_NAMES = Object.keys(LUCIDE_ICON_MAP);

export function DynamicLucideIcon({
  name,
  size = 18,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const IconComponent = LUCIDE_ICON_MAP[name] || Code2;
  return <IconComponent size={size} className={className} />;
}

export function RenderSocialIcon({
  social,
  className = "",
}: {
  social: SocialLinkItem;
  className?: string;
}) {
  const size = social.iconSize || 18;
  if (social.iconType === "custom" && social.customLogoUrl) {
    return (
      <span
        className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden ${className}`}
        style={{ width: size, height: size }}
      >
        <Image
          src={social.customLogoUrl}
          alt={social.name}
          width={size}
          height={size}
          unoptimized
          className="object-contain"
          style={{ width: size, height: size }}
        />
      </span>
    );
  }
  return <DynamicLucideIcon name={social.iconName} size={size} className={className} />;
}

/* ─────────────────────────────────────────────────────────────
   DEFAULTS
───────────────────────────────────────────────────────────── */

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  firstName: "Tonmoy",
  lastName: "Sarker",
  title: "Full-Stack Software Programmer",
  description:
    "I build pixel-perfect, engaging, and accessible digital experiences. Experienced in modern web technologies with a focus on scalable architecture and clean design.",
  heroImage: "",
};

export const DEFAULT_ABOUT_CONFIG: AboutConfig = {
  aboutImage: "",
  firstName: "Tonmoy",
  lastName: "Sarker",
  title: "Software Programmer at Cansoft Technology",
  description:
    "I am a passionate Software Programmer based in Bangladesh. I specialize in building robust, scalable web applications using modern technologies like Next.js, Node.js, and PostgreSQL. With a keen eye for detail and a drive for continuous learning, I strive to create software that not only works flawlessly but also provides an intuitive user experience.",
  location: "Bogura, Rajshahi, Bangladesh",
  highlights: [
    { id: "hl-1", icon: "Code2", key: "Stack", value: "Full-Stack" },
    { id: "hl-2", icon: "Briefcase", key: "Experience", value: "Cansoft Tech" },
    { id: "hl-3", icon: "GraduationCap", key: "Education", value: "BPI CST" },
  ],
};

export const DEFAULT_CONTACT_SOCIAL_CONFIG: ContactSocialConfig = {
  email: "tonmoysarkerbd@gmail.com",
  phone: "",
  location: "Bogura, Rajshahi, Bangladesh",
  socials: [
    {
      id: "soc-github",
      name: "GitHub",
      url: "https://github.com/TonmoySarker-BD",
      iconType: "lucide",
      iconName: "Github",
      customLogoUrl: "",
      iconSize: 18,
    },
    {
      id: "soc-linkedin",
      name: "LinkedIn",
      url: "https://linkedin.com/in/tonmoysarkerbd",
      iconType: "lucide",
      iconName: "Linkedin",
      customLogoUrl: "",
      iconSize: 18,
    },
    {
      id: "soc-twitter",
      name: "Twitter",
      url: "https://twitter.com/tonmoysarkerbd",
      iconType: "lucide",
      iconName: "Twitter",
      customLogoUrl: "",
      iconSize: 18,
    },
    {
      id: "soc-facebook",
      name: "Facebook",
      url: "https://facebook.com/tonmoysarkerbd",
      iconType: "lucide",
      iconName: "Facebook",
      customLogoUrl: "",
      iconSize: 18,
    },
  ],
};

/* ─────────────────────────────────────────────────────────────
   EXPERIENCE DURATION CALCULATOR
───────────────────────────────────────────────────────────── */

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

export function parseFlexibleDate(raw?: string | null): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(present|current|now)$/i.test(trimmed)) {
    return new Date();
  }

  // Match "Jan 2023", "January 2023", "Jan, 2023"
  const monthYearMatch = trimmed.match(/^([a-zA-Z]+)[,\s/-]+(\d{4})$/);
  if (monthYearMatch) {
    const mKey = monthYearMatch[1].toLowerCase();
    const year = parseInt(monthYearMatch[2], 10);
    if (mKey in MONTH_MAP && !Number.isNaN(year)) {
      return new Date(year, MONTH_MAP[mKey], 1);
    }
  }

  // Match "2023-01" or "2023/01"
  const isoYearMonth = trimmed.match(/^(\d{4})[-/](\d{1,2})$/);
  if (isoYearMonth) {
    const year = parseInt(isoYearMonth[1], 10);
    const month = parseInt(isoYearMonth[2], 10) - 1;
    return new Date(year, Math.max(0, Math.min(11, month)), 1);
  }

  // Match "01/2023" or "01-2023"
  const monthYearNumeric = trimmed.match(/^(\d{1,2})[-/](\d{4})$/);
  if (monthYearNumeric) {
    const month = parseInt(monthYearNumeric[1], 10) - 1;
    const year = parseInt(monthYearNumeric[2], 10);
    return new Date(year, Math.max(0, Math.min(11, month)), 1);
  }

  // Match standalone year "2023"
  if (/^\d{4}$/.test(trimmed)) {
    return new Date(parseInt(trimmed, 10), 0, 1);
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  return null;
}

export function calculateExperienceStats(experiences: Partial<Experience>[]): {
  totalMonths: number;
  formattedYears: string;
} {
  if (!experiences || experiences.length === 0) {
    return { totalMonths: 0, formattedYears: "0+" };
  }

  let totalMonths = 0;
  const now = new Date();

  for (const exp of experiences) {
    const start = parseFlexibleDate(exp.startDate);
    if (!start) continue;

    const end = exp.isCurrent
      ? now
      : parseFlexibleDate(exp.endDate) || now;

    const diffMonths =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth()) +
      1; // inclusive of start month

    if (diffMonths > 0) {
      totalMonths += diffMonths;
    }
  }

  if (totalMonths <= 0) {
    return { totalMonths: 0, formattedYears: "1+" };
  }

  const years = Math.floor(totalMonths / 12);
  if (years >= 1) {
    return { totalMonths, formattedYears: `${years}+` };
  }

  return { totalMonths, formattedYears: `${totalMonths}m+` };
}
