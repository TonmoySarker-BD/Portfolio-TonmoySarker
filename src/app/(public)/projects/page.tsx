import { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { getProjects } from "@/actions/projects";
import { ProjectCard } from "@/components/public/project-card";
import { SectionHeading } from "@/components/public/section-heading";

export const metadata: Metadata = {
  title: "Projects | Tonmoy Sarker",
  description:
    "Explore my portfolio of web development projects, full-stack applications, and open-source work.",
};

export default async function ProjectsPage() {
  const result = await getProjects();
  const projects = result.success && result.data ? result.data : [];

  return (
    <div className="pt-28 pb-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Portfolio"
          title="All Projects"
          subtitle="A collection of web applications, client solutions, and experimental projects"
        />

        {projects.length === 0 ? (
          <div className="mt-12 p-12 text-center border border-dashed rounded-3xl bg-white/60 dark:bg-[#0b0e18]/60 text-muted-foreground">
            <FolderKanban className="w-10 h-10 mx-auto mb-3 opacity-35 text-primary" />
            <p className="text-base font-semibold text-foreground">
              No projects published yet
            </p>
            <p className="text-sm mt-1">
              Projects added from the dashboard will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={{
                  ...project,
                  techStack: (project.techStack || []) as string[],
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
