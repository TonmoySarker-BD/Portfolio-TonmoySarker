import { Metadata } from "next";
import { getProjects } from "@/actions/projects";
import { ProjectCard } from "@/components/public/project-card";
import { SectionHeading } from "@/components/public/section-heading";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore my portfolio of web development projects, applications, and tools.",
};

export default async function ProjectsPage() {
  const result = await getProjects();
  const projects = result.success ? result.data : [];

  return (
    <div className="pt-24 pb-20">
      <div className="container px-4 md:px-6">
        <div className="mb-12">
          <SectionHeading title="All Projects" subtitle="A collection of my work" align="left" />
        </div>
        
        {projects && projects.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={{...project, techStack: (project.techStack || []) as string[]}} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
            <h3 className="text-xl font-medium text-muted-foreground">No projects found.</h3>
          </div>
        )}
      </div>
    </div>
  );
}
