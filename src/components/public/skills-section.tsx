import { getSkillsByCategory } from "@/actions/skills";
import { SectionHeading } from "./section-heading";
import { TechIcon } from "./tech-icons";
import { Layout, Server, Database, Wrench } from "lucide-react";

export async function SkillsSection() {
  const skillsResult = await getSkillsByCategory();

  // Comprehensive tech stack fallback with authentic names matching seed & user's stack
  const fallbackSkills: Record<
    string,
    { name: string; level?: string; description?: string }[]
  > = {
    Frontend: [
      { name: "Next.js", level: "Advanced", description: "App Router, SSR, Turbopack" },
      { name: "React", level: "Advanced", description: "Hooks, Server Components, State" },
      { name: "TypeScript", level: "Advanced", description: "Strict typing, Generics, Schemas" },
      { name: "Tailwind CSS", level: "Expert", description: "v4, Responsive design, Tokens" },
      { name: "JavaScript", level: "Expert", description: "ES6+, Async, DOM, Web APIs" },
      { name: "HTML5", level: "Expert", description: "Semantic markup, Accessibility" },
      { name: "CSS3", level: "Expert", description: "Flexbox, Grid, Animations" },
    ],
    Backend: [
      { name: "Node.js", level: "Advanced", description: "Runtime, Event-driven architecture" },
      { name: "Express.js", level: "Advanced", description: "REST APIs, Middleware, Auth" },
      { name: "Nest.js", level: "Proficient", description: "Modular architecture, TypeScript" },
      { name: "REST APIs", level: "Expert", description: "API design, Versioning, Docs" },
    ],
    Database: [
      { name: "PostgreSQL", level: "Advanced", description: "Relational modeling, SQL, Indexing" },
      { name: "NeonDB", level: "Advanced", description: "Serverless Postgres, Branching" },
      { name: "MongoDB", level: "Advanced", description: "NoSQL, Aggregations, Atlas" },
      { name: "Mongoose", level: "Advanced", description: "Schema modeling, Validation" },
      { name: "Drizzle ORM", level: "Advanced", description: "Type-safe SQL migrations" },
      { name: "Firebase", level: "Proficient", description: "Auth, Firestore, Realtime" },
    ],
    "Tools & DevOps": [
      { name: "Git", level: "Advanced", description: "Version control, Branching, Rebase" },
      { name: "GitHub", level: "Advanced", description: "Actions, CI/CD, Workflows" },
      { name: "Docker", level: "Intermediate", description: "Containers, Dockerfiles, Compose" },
      { name: "Linux", level: "Proficient", description: "CLI, Bash scripting, Server admin" },
      { name: "VS Code", level: "Expert", description: "Productivity, Debugging, Extensions" },
      { name: "Vercel", level: "Advanced", description: "Edge functions, Analytics, Deploy" },
      { name: "Cloudflare", level: "Advanced", description: "R2 Storage, DNS, CDN" },
    ],
  };

  const rawData = skillsResult.success && skillsResult.data ? skillsResult.data : null;
  const categoriesToRender: Record<string, { name: string; level?: string; description?: string }[]> =
    rawData && Object.keys(rawData).length > 0
      ? (rawData as unknown as Record<string, { name: string; level?: string; description?: string }[]>)
      : fallbackSkills;

  const categoryMeta: Record<string, { icon: typeof Layout; label: string }> = {
    Frontend: { icon: Layout, label: "Client-side & UI architecture" },
    Backend: { icon: Server, label: "Server-side runtimes & RESTful APIs" },
    Database: { icon: Database, label: "Relational & NoSQL database management" },
    Tools: { icon: Wrench, label: "Development tooling, CI/CD & Cloud" },
    "Tools & DevOps": { icon: Wrench, label: "Development tooling, CI/CD & Cloud" },
  };

  return (
    <section id="skills" className="py-24 border-t border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Technical Stack"
          title="Skills & Technologies"
          subtitle="The modern languages, frameworks, databases, and developer tools I leverage to build robust, scalable applications."
        />

        <div className="space-y-12">
          {Object.entries(categoriesToRender).map(([category, skills]) => {
            const meta = categoryMeta[category] || { icon: Wrench, label: "Technical skills" };
            const CategoryIcon = meta.icon;

            return (
              <div key={category} className="space-y-5">
                <div className="flex items-center gap-3 border-b border-border/60 pb-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <CategoryIcon size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground tracking-tight">{category}</h3>
                    <p className="text-xs text-muted-foreground">{meta.label}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="group relative bg-card border border-border/70 hover:border-primary/50 rounded-xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col items-center text-center justify-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl bg-muted/50 group-hover:bg-primary/10 flex items-center justify-center transition-colors p-2.5">
                        <TechIcon
                          name={skill.name}
                          className="w-7 h-7 group-hover:scale-110 transition-transform duration-300"
                        />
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
