import { getSkillsByCategory } from "@/actions/skills";
import { SectionHeading } from "./section-heading";
import { TechIcon } from "./tech-icons";
import Image from "next/image";

export async function SkillsSection() {
  const skillsResult = await getSkillsByCategory();
  const groupedData = skillsResult.success && skillsResult.data ? skillsResult.data : [];

  if (groupedData.length === 0) {
    return null; // Don't render section if there are no categories
  }

  return (
    <section id="skills" className="py-24 border-t border-border/50">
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
                      className="group relative bg-card border border-border/70 hover:border-primary/50 rounded-xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col items-center text-center justify-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl bg-muted/50 group-hover:bg-primary/10 flex items-center justify-center transition-colors overflow-hidden relative">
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
