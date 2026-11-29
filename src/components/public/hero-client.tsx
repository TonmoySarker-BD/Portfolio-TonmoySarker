"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Download, Mail, MapPin } from "lucide-react";
import { TechIcon } from "@/components/public/tech-icons";
import type { SkillGroup } from "@/types";

const fallbackSkillGroups: SkillGroup[] = [
  {
    category: { id: "3", name: "Database", description: "Database management", image: "", sortOrder: 3 },
    skills: [
      { id: "s7", categoryId: "3", name: "PostgreSQL", description: "Relational DB", logoUrl: "", proficiency: 82, sortOrder: 1 },
      { id: "s8", categoryId: "3", name: "MongoDB", description: "NoSQL DB", logoUrl: "", proficiency: 85, sortOrder: 2 },
    ],
  },
  {
    category: { id: "2", name: "Backend", description: "Server-side runtimes", image: "", sortOrder: 2 },
    skills: [
      { id: "s5", categoryId: "2", name: "Node.js", description: "JS Runtime", logoUrl: "", proficiency: 88, sortOrder: 1 },
      { id: "s6", categoryId: "2", name: "Express.js", description: "Web Framework", logoUrl: "", proficiency: 85, sortOrder: 2 },
      { id: "s9", categoryId: "2", name: "Docker", description: "Containers", logoUrl: "", proficiency: 80, sortOrder: 3 },
    ],
  },
  {
    category: { id: "1", name: "Frontend", description: "UI architecture", image: "", sortOrder: 1 },
    skills: [
      { id: "s1", categoryId: "1", name: "React", description: "UI Library", logoUrl: "", proficiency: 90, sortOrder: 1 },
      { id: "s2", categoryId: "1", name: "Next.js", description: "React Framework", logoUrl: "", proficiency: 85, sortOrder: 2 },
      { id: "s3", categoryId: "1", name: "TypeScript", description: "Static Typing", logoUrl: "", proficiency: 85, sortOrder: 3 },
      { id: "s4", categoryId: "1", name: "Tailwind CSS", description: "Utility CSS", logoUrl: "", proficiency: 90, sortOrder: 4 },
    ],
  },
];

interface HeroClientProps {
  firstName?: string;
  lastName?: string;
  name?: string;
  title: string;
  bio: string;
  location: string | null;
  avatarUrl: string | null;
  skillGroups?: SkillGroup[];
  stats?: {
    experienceYears: string;
    projectsCount: string;
    techCount: string;
  };
  isDashboardPreview?: boolean;
}

export function HeroClient({
  firstName,
  lastName,
  name,
  title,
  bio,
  location,
  avatarUrl,
  skillGroups = [],
  stats = {
    experienceYears: "2+",
    projectsCount: "15+",
    techCount: "10+",
  },
  isDashboardPreview = false,
}: HeroClientProps) {
  const fallbackParts = (name || "Tonmoy Sarker").split(" ");
  const displayFirstName = firstName ?? fallbackParts[0] ?? "Tonmoy";
  const displayLastName = lastName ?? fallbackParts.slice(1).join(" ");
  const fullName = [displayFirstName, displayLastName].filter(Boolean).join(" ") || "Tonmoy Sarker";

  // Filter non-empty categories and sort ascending by skill count:
  // Fewer skills -> smaller inner circle; More skills -> larger outer circle
  const activeGroups = (skillGroups.length > 0 ? skillGroups : fallbackSkillGroups)
    .filter((group) => group.skills.length > 0)
    .slice()
    .sort((a, b) => {
      if (a.skills.length !== b.skills.length) {
        return a.skills.length - b.skills.length;
      }
      return (a.category.sortOrder ?? 0) - (b.category.sortOrder ?? 0);
    });

  const ringCount = activeGroups.length;
  const baseRadius = ringCount >= 4 ? 152 : 162;
  const ringStep = ringCount <= 3 ? 42 : 34;

  // Build dynamic rings (1 ring per category)
  const categoryRings = activeGroups.map((group, ringIdx) => ({
    category: group.category,
    skills: group.skills,
    radius: baseRadius + ringIdx * ringStep,
    duration: 18 + ringIdx * 8,
    clockwise: ringIdx % 2 === 0,
  }));

  const maxRadius =
    categoryRings.length > 0
      ? categoryRings[categoryRings.length - 1].radius
      : 240;
  const ORBIT_SIZE = (maxRadius + 18) * 2;

  return (
    <section
      className={`relative ${
        isDashboardPreview
          ? "rounded-3xl border border-slate-200/90 dark:border-white/12 bg-white/80 dark:bg-[#06070b] p-6 sm:p-10 overflow-hidden shadow-lg"
          : "min-h-screen flex items-center overflow-hidden"
      }`}
    >
      {/* ── Main content ── */}
      <div className={`${isDashboardPreview ? "w-full" : "container mx-auto px-4 md:px-8 py-12"} relative z-10`}>
        <div className="flex flex-col-reverse lg:flex-row items-center gap-8 lg:gap-4">

          {/* ──────── LEFT TEXT (60%) ──────── */}
          <div className="w-full lg:w-[60%] flex flex-col gap-7">

            {/* Name + title */}
            <div className="space-y-3">
              <p className="text-sm font-mono text-muted-foreground tracking-[0.2em] uppercase">
                Hi, I&apos;m
              </p>
              <h1 className="font-black tracking-tighter leading-[0.9] text-foreground">
                <span className="block text-5xl sm:text-7xl md:text-8xl">
                  {displayFirstName}
                </span>
                {displayLastName && (
                  <span className="block text-5xl sm:text-7xl md:text-8xl text-primary">
                    {displayLastName}
                  </span>
                )}
              </h1>
              <div className="flex items-center gap-3 pt-1">
                <div className="h-0.5 w-8 bg-primary rounded-full" />
                <p className="text-lg sm:text-xl text-muted-foreground font-medium">
                  {title}
                </p>
              </div>
            </div>

            {/* Bio */}
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              {bio}
            </p>

            {/* Location */}
            {location && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin size={14} className="text-primary shrink-0" />
                {location}
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-2.5 sm:gap-4 pt-1">
              <a
                href="/resume"
                download="TonmoySarkerResume.pdf"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold rounded-xl sm:rounded-2xl whitespace-nowrap bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5"
              >
                <Download size={14} className="shrink-0" />
                Download Resume
              </a>
              <Link
                href="/#contact"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold rounded-xl sm:rounded-2xl whitespace-nowrap border border-slate-200/90 dark:border-white/15 bg-white/90 dark:bg-[#0b0e18] hover:border-violet-500/50 dark:hover:border-violet-400/50 text-foreground hover:text-primary transition-all shadow-xs hover:-translate-y-0.5"
              >
                <Mail size={14} className="shrink-0" />
                Contact Me
                <ArrowRight size={13} className="shrink-0" />
              </Link>
            </div>

            {/* Dynamic Stats row */}
            <div className="flex flex-wrap gap-8 pt-4">
              {[
                { value: stats.experienceYears, label: "Years Experience" },
                { value: stats.projectsCount, label: "Projects Built" },
                { value: stats.techCount, label: "Technologies" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-black text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ──────── RIGHT ORBIT (40%) ──────── */}
          <div
            className={`w-full lg:w-[40%] flex items-center justify-center mt-10 lg:mt-0 ${
              isDashboardPreview ? "scale-85 xl:scale-90" : "xl:scale-100 2xl:scale-105"
            } transition-transform duration-500 origin-center`}
          >
            {/* Outer container — exact size to hold all category rings */}
            <div
              className="relative shrink-0 flex items-center justify-center"
              style={{ width: ORBIT_SIZE, height: ORBIT_SIZE, maxWidth: "100%", maxHeight: "100vw" }}
            >
              {/* ── Category Ring trace circles ── */}
              {categoryRings.map((ring) => (
                <div
                  key={ring.category.id}
                  className="absolute rounded-full border border-slate-300/70 dark:border-white/15 pointer-events-none"
                  style={{
                    width:  ring.radius * 2,
                    height: ring.radius * 2,
                    top:    "50%",
                    left:   "50%",
                    transform: "translate(-50%, -50%)",
                  }}
                />
              ))}

              {/* ── Orbiting skills per category ring ── */}
              {categoryRings.map((ring) => {
                const count = ring.skills.length;
                return ring.skills.map((skill, skillIdx) => {
                  const angle = (skillIdx / count) * 360;
                  const delay = -((angle / 360) * ring.duration);
                  return (
                    <OrbitPlanet
                      key={skill.id}
                      name={skill.name}
                      categoryName={ring.category.name}
                      logoUrl={skill.logoUrl}
                      radius={ring.radius}
                      duration={ring.duration}
                      clockwise={ring.clockwise}
                      delay={delay}
                    />
                  );
                });
              })}

              {/* ── Centre avatar (the "sun") ── */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                {/* Zero-cost radial-gradient aura (no blur filter) */}
                <div
                  className="absolute -inset-8 rounded-full pointer-events-none"
                  style={{
                    background: "radial-gradient(circle, rgba(109, 40, 217, 0.22) 0%, transparent 70%)",
                  }}
                />
                {/* Avatar */}
                <div
                  className={`relative ${
                    ringCount >= 4 ? "w-64 h-64" : "w-68 h-68"
                  } rounded-full border border-slate-200 dark:border-white/15 shadow-2xl shadow-primary/15 overflow-hidden bg-white dark:bg-[#0b0e18]`}
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={fullName}
                      fill
                      unoptimized
                      className="object-cover"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl font-black text-primary/20 select-none">
                      {displayFirstName.charAt(0)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   OrbitPlanet — zero-size pivot technique:
   A 0×0 div sits at the orbit center. It rotates, sweeping the
   planet (offset by `radius` along the X axis) around the circle.
   The planet itself counter-rotates so the icon stays upright.
──────────────────────────────────────────────────────────── */
function OrbitPlanet({
  name,
  categoryName,
  logoUrl,
  radius,
  duration,
  clockwise,
  delay,
}: {
  name: string;
  categoryName: string;
  logoUrl?: string | null;
  radius: number;
  duration: number;
  clockwise: boolean;
  delay: number;
}) {
  const pivotAnim    = clockwise ? "orbit-cw"         : "orbit-ccw";
  const counterAnim  = clockwise ? "counter-orbit-cw" : "counter-orbit-ccw";

  return (
    /* Zero-size pivot at the orbit centre. z-30 ensures planets render over the z-20 avatar */
    <div
      className="absolute top-1/2 left-1/2 z-30"
      style={{
        width: 0,
        height: 0,
        animation: `${pivotAnim} ${duration}s linear infinite`,
        animationDelay: `${delay}s`,
      }}
    >
      {/* Planet offset to the ring radius, counter-rotated to stay upright */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: radius,
          transform: "translate(-50%, -50%)",
          animation: `${counterAnim} ${duration}s linear infinite`,
          animationDelay: `${delay}s`,
        }}
      >
        <div
          className="w-8 h-8 rounded-xl bg-white/95 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 shadow-md flex items-center justify-center hover:scale-110 transition-all cursor-default overflow-hidden relative"
          title={`${name} (${categoryName})`}
        >
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={name}
              fill
              unoptimized
              className="object-contain p-1.5"
            />
          ) : (
            <TechIcon name={name} className="w-4 h-4" />
          )}
        </div>
      </div>
    </div>
  );
}
