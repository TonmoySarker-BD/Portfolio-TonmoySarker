import { getSkillsByCategory } from "@/actions/skills";
import { SectionHeading } from "./section-heading";
import { TechIcon } from "./tech-icons";
import Image from "next/image";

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

  const groupedData = rawData.length > 0 ? rawData : fallbackData;

  if (groupedData.length === 0) {
    return null; // Should not happen with fallback
  }

  return (
    <section id="skills" className="py-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Technical Stack"
          title="Skills & Technologies"
          subtitle="The modern languages, frameworks, databases, and developer tools I leverage to build robust, scalable applications."
        />

        <div className="space-y-12">
          {groupedData.map((group) => {
            const cat = group.category;
            const skills = group.skills;
            if (skills.length === 0) return null;

            return (
              <div key={cat.id} className="space-y-5">
                <div className="flex items-center gap-3 border-b border-border/60 pb-3">
                  {cat.image ? (
                    <div className="w-10 h-10 rounded-lg relative overflow-hidden bg-muted shadow-sm">
                      <Image src={cat.image} fill className="object-cover" alt={cat.name} unoptimized />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shadow-sm">
                      {cat.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-foreground tracking-tight">{cat.name}</h3>
                    {cat.description && (
                      <p className="text-xs text-muted-foreground">{cat.description}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="group relative bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col items-center text-center justify-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] group-hover:bg-primary/10 dark:group-hover:bg-violet-500/15 flex items-center justify-center transition-colors overflow-hidden relative">
                        {skill.logoUrl ? (
                          <Image src={skill.logoUrl} fill className="object-contain p-2 group-hover:scale-110 transition-transform duration-300" alt={skill.name} unoptimized />
                        ) : (
                          <TechIcon
                            name={skill.name}
                            className="w-7 h-7 group-hover:scale-110 transition-transform duration-300"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-foreground tracking-tight group-hover:text-primary transition-colors">
                          {skill.name}
                        </div>
                        {skill.description && (
                          <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                            {skill.description}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
