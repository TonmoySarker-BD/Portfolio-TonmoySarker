import Image from "next/image";
import { getExperiences } from "@/actions/experience";
import { SectionHeading } from "./section-heading";
import { TechIcon } from "./tech-icons";
import { ArrowUpRight } from "lucide-react";
import type { Experience } from "@/types";

const companyMeta: Record<
  string,
  {
    type: string;
    location: string;
    initials: string;
    accentColor: string;
    bgColor: string;
    number: string;
  }
> = {
  "Cansoft Technology": {
    type: "Full-Time Employment",
    location: "Bogura, Bangladesh",
    initials: "CT",
    accentColor: "text-blue-500",
    bgColor: "bg-blue-500/8 border-blue-500/20",
    number: "01",
  },
  Freelance: {
    type: "Contract & Remote",
    location: "Global Clients",
    initials: "FL",
    accentColor: "text-violet-500",
    bgColor: "bg-violet-500/8 border-violet-500/20",
    number: "02",
  },
};

const techStacksByCompany: Record<string, string[]> = {
  "Cansoft Technology": [
    "Next.js", "React", "TypeScript", "Node.js",
    "PostgreSQL", "NeonDB", "Tailwind CSS", "REST APIs", "Docker", "Git",
  ],
  Freelance: [
    "React", "Node.js", "Express.js", "MongoDB",
    "Mongoose", "JavaScript", "HTML5", "CSS3", "Git",
  ],
};

export async function ExperienceSection() {
  const expRes = await getExperiences();

  const fallbackExperiences: Partial<Experience>[] = [
    {
      id: "exp-1",
      company: "Cansoft Technology",
      role: "Software Programmer",
      description:
        "Build and ship production-grade full-stack applications using Next.js 16, React 19, TypeScript, and Node.js.\nDesign relational schemas and optimize PostgreSQL queries for performance at scale using NeonDB.\nImplement secure authentication pipelines, server actions, and RESTful API endpoints consumed by client applications.\nDeliver responsive, accessible UIs with Tailwind CSS and participate in code reviews and CI/CD automation.",
      startDate: "Jan 2024",
      endDate: null,
      isCurrent: true,
    },
    {
      id: "exp-2",
      company: "Freelance",
      role: "Full Stack Developer",
      description:
        "Engineered 20+ custom web platforms — e-commerce storefronts, SaaS tools, and CMS dashboards — for international clients.\nBuilt RESTful APIs and backend microservices with Node.js, Express.js, MongoDB, and Mongoose.\nConverted Figma mockups into pixel-perfect, mobile-first interfaces with fast load times and strong SEO.\nOwned the full delivery lifecycle: architecture, development, deployment, and client handoff.",
      startDate: "Jan 2022",
      endDate: "Dec 2023",
      isCurrent: false,
    },
  ];

  const experiences =
    expRes.success && expRes.data && expRes.data.length > 0
      ? expRes.data
      : (fallbackExperiences as Experience[]);

  return (
    <section id="experience" className="py-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Career Journey"
          title="Work Experience"
          subtitle="Building production software and shipping real products."
        />

        <div className="mt-16 space-y-0 max-w-5xl mx-auto">
          {experiences.map((exp, index) => {
            const meta = companyMeta[exp.company] ?? {
              type: "Software Engineering",
              location: "Remote",
              initials: exp.company.slice(0, 2).toUpperCase(),
              accentColor: "text-primary",
              bgColor: "bg-primary/8 border-primary/20",
              number: String(index + 1).padStart(2, "0"),
            };

            const stack = techStacksByCompany[exp.company] ?? [
              "TypeScript", "React", "Next.js", "Node.js",
            ];

            const bullets = (exp.description ?? "")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);

            const isLast = index === experiences.length - 1;

            return (
              <div
                key={exp.id}
                className={`group relative grid grid-cols-1 md:grid-cols-[200px_1fr] gap-0 ${
                  !isLast ? "border-b border-border/40" : ""
                }`}
              >
                {/* ── LEFT COLUMN ── number + company meta */}
                <div className="md:border-r border-border/40 py-10 md:pr-10 flex flex-col gap-5">
                  {/* Big ordinal number */}
                  <span
                    className={`font-mono text-6xl font-black leading-none select-none ${meta.accentColor} opacity-15 group-hover:opacity-30 transition-opacity duration-300`}
                  >
                    {meta.number}
                  </span>

                  {/* Company avatar + name */}
                  <div className="flex items-center gap-3 md:flex-col md:items-start">
                    {exp.logoUrl ? (
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-border shrink-0 bg-background">
                        <Image src={exp.logoUrl} alt={exp.company} fill className="object-cover" />
                      </div>
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 font-bold font-mono text-sm ${meta.bgColor} ${meta.accentColor}`}
                      >
                        {meta.initials}
                      </div>
                    )}
                    <div>
                      <p className={`text-sm font-bold ${meta.accentColor}`}>{exp.company}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{meta.type}</p>
                    </div>
                  </div>

                  {/* Date range */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                      Period
                    </p>
                    <p className="text-sm font-medium text-foreground tabular-nums">
                      {exp.startDate} —<br />
                      {exp.isCurrent ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-500 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                          Present
                        </span>
                      ) : (
                        exp.endDate ?? "N/A"
                      )}
                    </p>
                  </div>

                  {/* Location */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                      Location
                    </p>
                    <p className="text-sm text-foreground">{meta.location}</p>
                  </div>
                </div>

                {/* ── RIGHT COLUMN ── role details */}
                <div className="py-10 md:pl-10 flex flex-col gap-7">
                  {/* Role title row */}
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
                      {exp.role}
                    </h3>
                    <div
                      className={`p-2 rounded-xl border ${meta.bgColor} shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                    >
                      <ArrowUpRight size={16} className={meta.accentColor} />
                    </div>
                  </div>

                  {/* What I did — clean readable prose bullets */}
                  {bullets.length > 0 && (
                    <ul className="space-y-3">
                      {bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span
                            className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${meta.accentColor.replace("text-", "bg-")}`}
                          />
                          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                            {bullet}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Tech stack row */}
                  {stack.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-border/40">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                        Stack
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {stack.map((tech) => (
                          <div
                            key={tech}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium bg-white/90 dark:bg-[#0b0e18] text-secondary-foreground border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:bg-primary/5 transition-colors"
                          >
                            <TechIcon name={tech} className="w-3.5 h-3.5" />
                            {tech}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
