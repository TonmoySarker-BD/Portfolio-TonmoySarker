import Image from "next/image";
import { getExperiences } from "@/actions/experience";
import { SectionHeading } from "./section-heading";
import { TechIcon } from "./tech-icons";
import { Calendar, MapPin } from "lucide-react";
import type { Experience } from "@/types";

export async function ExperienceSection() {
  const expRes = await getExperiences();

  // Fallback experiences with authentic software engineering copy
  const fallbackExperiences: Partial<Experience>[] = [
    {
      id: "exp-1",
      company: "Cansoft Technology",
      role: "Software Programmer",
      description:
        "Architect and engineer production-grade full-stack web applications utilizing Next.js 16, React 19, TypeScript, and Node.js.\nDesign high-performance relational database schemas and optimize query execution with PostgreSQL and NeonDB.\nImplement robust server actions, secure authentication pipelines, and scalable RESTful API endpoints.\nCraft responsive, accessible user interfaces with Tailwind CSS, achieving fast load times and optimal SEO.\nParticipate in agile sprint planning, automated CI/CD pipeline deployments, and peer code reviews.",
      startDate: "Jan 2024",
      endDate: null,
      isCurrent: true,
    },
    {
      id: "exp-2",
      company: "Freelance",
      role: "Full Stack Developer",
      description:
        "Engineered and delivered 20+ custom web platforms, e-commerce storefronts, and client CMS dashboards for international clients.\nDeveloped performant backend microservices and REST APIs using Node.js, Express.js, and MongoDB / Mongoose.\nTransformed Figma and client wireframes into pixel-perfect, mobile-first responsive web applications.\nManaged end-to-end client delivery cycles from initial architecture design to production hosting and domain routing.",
      startDate: "Jan 2022",
      endDate: "Dec 2023",
      isCurrent: false,
    },
  ];

  const experiences =
    expRes.success && expRes.data && expRes.data.length > 0
      ? expRes.data
      : (fallbackExperiences as Experience[]);

  const companyMeta: Record<
    string,
    { type: string; location: string; initials: string; gradient: string }
  > = {
    "Cansoft Technology": {
      type: "Full-Time",
      location: "Bogura, Bangladesh",
      initials: "CT",
      gradient: "from-blue-600/20 via-indigo-600/10 to-primary/20",
    },
    Freelance: {
      type: "Contract / Remote",
      location: "Worldwide Clients",
      initials: "FL",
      gradient: "from-violet-600/20 via-purple-600/10 to-pink-600/20",
    },
  };

  const techStacksByCompany: Record<string, string[]> = {
    "Cansoft Technology": [
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "NeonDB",
      "Tailwind CSS",
      "REST APIs",
      "Docker",
      "Git",
    ],
    Freelance: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "JavaScript",
      "HTML5",
      "CSS3",
      "Git",
    ],
  };

  return (
    <section id="experience" className="py-24 bg-muted/20 border-t border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Career Journey"
          title="Work Experience"
          subtitle="My professional engineering journey building scalable web applications and delivering production impact."
        />

        <div className="max-w-4xl mx-auto mt-12 space-y-8">
          {experiences.map((exp) => {
            const meta = companyMeta[exp.company] || {
              type: "Software Engineering",
              location: "On-site / Remote",
              initials: exp.company.slice(0, 2).toUpperCase(),
              gradient: "from-primary/20 via-primary/10 to-muted",
            };

            const stack = techStacksByCompany[exp.company] || [
              "TypeScript",
              "React",
              "Next.js",
              "Node.js",
              "PostgreSQL",
            ];

            const bullets = (exp.description || "")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);

            return (
              <div
                key={exp.id}
                className={`group relative bg-card border rounded-2xl p-6 sm:p-8 md:p-10 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 space-y-6 ${
                  exp.isCurrent
                    ? "border-primary/40 shadow-xs shadow-primary/5 hover:border-primary/60"
                    : "border-border/70 hover:border-primary/40"
                }`}
              >
                {/* Accent top banner for active role */}
                {exp.isCurrent && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-primary to-primary/40 rounded-t-2xl" />
                )}

                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border/60">
                  <div className="flex items-start gap-4 sm:gap-5">
                    {/* Company Avatar / Logo */}
                    {exp.logoUrl ? (
                      <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-border shrink-0 bg-background">
                        <Image
                          src={exp.logoUrl}
                          alt={exp.company}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} border border-border/80 text-primary flex items-center justify-center shrink-0 font-bold font-mono text-base shadow-inner group-hover:scale-105 transition-transform duration-300`}
                      >
                        {meta.initials}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                        {exp.role}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className="font-semibold text-primary">{exp.company}</span>
                        <span className="text-muted-foreground/40">•</span>
                        <span className="text-muted-foreground font-medium">{meta.type}</span>
                        <span className="text-muted-foreground/40 hidden sm:inline">•</span>
                        <span className="inline-flex items-center gap-1 text-muted-foreground text-xs hidden sm:inline-flex">
                          <MapPin size={13} className="text-primary/70" />
                          {meta.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Date & Active Status Badges */}
                  <div className="flex flex-row sm:flex-col items-start sm:items-end gap-2 shrink-0">
                    {exp.isCurrent && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Present Position
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border/50">
                      <Calendar size={13} className="text-primary" />
                      {exp.startDate} – {exp.isCurrent ? "Present" : exp.endDate || "N/A"}
                    </span>
                  </div>
                </div>

                {/* Key Deliverables / Responsibilities */}
                {bullets.length > 0 ? (
                  <div className="space-y-3">
                    {bullets.map((bullet, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          {bullet}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : exp.description ? (
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                    {exp.description}
                  </p>
                ) : null}

                {/* Applied Tech Stack with Vector SVG Logos */}
                {stack.length > 0 && (
                  <div className="pt-5 border-t border-border/60 space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Technologies & Frameworks
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {stack.map((tech) => (
                        <div
                          key={tech}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary text-secondary-foreground border border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                        >
                          <TechIcon name={tech} className="w-3.5 h-3.5" />
                          <span>{tech}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
