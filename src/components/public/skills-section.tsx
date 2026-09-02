import { getSkillsByCategory } from "@/actions/skills";
import { SectionHeading } from "./section-heading";

export async function SkillsSection() {
  const skillsResult = await getSkillsByCategory();
  
  // Fallback data if DB is empty or action fails
  const fallbackSkills = {
    Frontend: [{ name: "React" }, { name: "Next.js" }, { name: "Tailwind CSS" }],
    Backend: [{ name: "Node.js" }, { name: "Express.js" }, { name: "Nest.js" }],
    Database: [{ name: "PostgreSQL" }, { name: "MongoDB" }, { name: "Firebase" }],
    Tools: [{ name: "TypeScript" }, { name: "Git" }],
  };

  const categoriesToRender = skillsResult.success && skillsResult.data
    ? skillsResult.data
    : fallbackSkills;

  return (
    <section id="skills" className="py-20">
      <div className="container px-4 md:px-6">
        <SectionHeading title="My Skills" subtitle="Technologies and tools I work with" />
        
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {Object.entries(categoriesToRender).map(([category, skills]) => (
            <div key={category} className="bg-card border rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-semibold mb-4 text-center border-b pb-2">{category}</h3>
              <div className="flex flex-wrap gap-2 justify-center">
                {skills.map((skill: { name: string }) => (
                  <span
                    key={skill.name}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
