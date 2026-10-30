import { getSkillsByCategory } from "@/actions/skills";
import { SectionHeading } from "./section-heading";
import { TechIcon } from "./tech-icons";
import Image from "next/image";
import { Layout, Server, Database, Wrench, Layers } from "lucide-react";

function CategoryBadgeIcon({ name }: { name: string }) {
  const lower = name.toLowerCase();
  if (lower.includes("front") || lower.includes("ui") || lower.includes("web")) {
    return <Layout className="w-4 h-4" />;
  }
  if (lower.includes("back") || lower.includes("server") || lower.includes("api")) {
    return <Server className="w-4 h-4" />;
  }
  if (lower.includes("data") || lower.includes("db") || lower.includes("storage")) {
    return <Database className="w-4 h-4" />;
  }
  if (lower.includes("tool") || lower.includes("devops") || lower.includes("cloud")) {
    return <Wrench className="w-4 h-4" />;
  }
  return <Layers className="w-4 h-4" />;
}

export async function SkillsSection() {
  const skillsResult = await getSkillsByCategory();
  const rawData = skillsResult.success && skillsResult.data ? skillsResult.data : [];

  const fallbackData = [
    {
      category: { id: "1", name: "Frontend", description: "Client-side & UI architecture", image: "", sortOrder: 1 },
      skills: [
        { id: "s1", categoryId: "1", name: "React", description: "UI Library", logoUrl: "", proficiency: 90, sortOrder: 1 },
        { id: "s2", categoryId: "1", name: "Next.js", description: "React Framework", logoUrl: "", proficiency: 85, sortOrder: 2 },
        { id: "s3", categoryId: "1", name: "TypeScript", description: "Static Typing", logoUrl: "", proficiency: 85, sortOrder: 3 },
        { id: "s4", categoryId: "1", name: "Tailwind CSS", description: "Utility CSS", logoUrl: "", proficiency: 90, sortOrder: 4 },
      ]
    },
    {
      category: { id: "2", name: "Backend", description: "Server-side runtimes & RESTful APIs", image: "", sortOrder: 2 },
      skills: [
        { id: "s5", categoryId: "2", name: "Node.js", description: "JS Runtime", logoUrl: "", proficiency: 88, sortOrder: 1 },
        { id: "s6", categoryId: "2", name: "Express.js", description: "Web Framework", logoUrl: "", proficiency: 85, sortOrder: 2 },
      ]
    },
    {
      category: { id: "3", name: "Database", description: "Relational & NoSQL database management", image: "", sortOrder: 3 },
      skills: [
        { id: "s7", categoryId: "3", name: "PostgreSQL", description: "Relational DB", logoUrl: "", proficiency: 82, sortOrder: 1 },
        { id: "s8", categoryId: "3", name: "MongoDB", description: "NoSQL DB", logoUrl: "", proficiency: 85, sortOrder: 2 },
      ]
    }
  ];

  const groupedData = (rawData.length > 0 ? rawData : fallbackData).filter(
    (g) => g.skills.length > 0
  );

  if (groupedData.length === 0) {
    return null;
  }

  return (
    <section id="skills" className="py-20">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Technical Stack"
          title="Skills & Technologies"
          subtitle="Core languages, frameworks, databases, and tools I use to build fast, reliable software."
        />

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5  mx-auto">
          {groupedData.map((group) => {
            const cat = group.category;
            const skills = group.skills;

            return (
              <div
                key={cat.id}
                className="group/cat relative rounded-2xl bg-white/85 dark:bg-[#0b0e18]/90 border border-slate-200/90 dark:border-white/12 hover:border-violet-500/40 dark:hover:border-violet-400/40 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Subtle corner glow on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full bg-gradient-to-br from-primary/10 via-violet-500/10 to-transparent opacity-0 group-hover/cat:opacity-100 transition-opacity duration-300"
                />

                <div>
                  {/* Compact Category Header */}
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.07]">
                    <div className="flex items-center gap-3 min-w-0">
                      {cat.image ? (
                        <div className="w-9 h-9 rounded-xl relative overflow-hidden bg-muted shrink-0 border border-slate-200/70 dark:border-white/10">
                          <Image
                            src={cat.image}
                            fill
                            className="object-cover"
                            alt={cat.name}
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/15 to-violet-500/10 dark:from-violet-500/20 dark:to-cyan-500/10 border border-primary/20 dark:border-violet-400/20 text-primary dark:text-violet-300 flex items-center justify-center shrink-0">
                          <CategoryBadgeIcon name={cat.name} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-foreground tracking-tight truncate">
                          {cat.name}
                        </h3>
                        {cat.description && (
                          <p className="text-xs text-muted-foreground truncate">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.05] text-muted-foreground border border-slate-200/70 dark:border-white/10 shrink-0">
                      {skills.length} {skills.length === 1 ? "skill" : "skills"}
                    </span>
                  </div>

                  {/* High-Density Interactive Skill Pills */}
                  <div className="flex flex-wrap gap-2.5 pt-4">
                    {skills.map((skill) => (
                      <div
                        key={skill.id}
                        title={skill.description ? `${skill.name} — ${skill.description}` : skill.name}
                        className="group/skill inline-flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50/90 dark:bg-white/[0.035] border border-slate-200/80 dark:border-white/10 hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:bg-white dark:hover:bg-white/[0.07] hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200"
                      >
                        <div className="w-6 h-6 rounded-md bg-white dark:bg-[#111627] border border-slate-200/70 dark:border-white/10 flex items-center justify-center shrink-0 overflow-hidden relative">
                          {skill.logoUrl ? (
                            <Image
                              src={skill.logoUrl}
                              fill
                              className="object-contain p-0.5 group-hover/skill:scale-110 transition-transform duration-200"
                              alt={skill.name}
                              unoptimized
                            />
                          ) : (
                            <TechIcon
                              name={skill.name}
                              className="w-4 h-4 group-hover/skill:scale-110 transition-transform duration-200"
                            />
                          )}
                        </div>
                        <span className="text-xs sm:text-[13px] font-semibold text-foreground tracking-tight group-hover/skill:text-primary dark:group-hover/skill:text-violet-300 transition-colors">
                          {skill.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
