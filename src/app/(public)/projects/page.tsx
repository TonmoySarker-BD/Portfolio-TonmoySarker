import { Metadata } from "next";
import { getProjects } from "@/actions/projects";
import { ProjectCard } from "@/components/public/project-card";
import { SectionHeading } from "@/components/public/section-heading";

export const metadata: Metadata = {
  title: "Projects | Tonmoy Sarker",
  description: "Explore my portfolio of web development projects, full-stack applications, and open-source work.",
};

export default async function ProjectsPage() {
  const result = await getProjects();
  
  const fallbackProjects = [
    {
      id: "project-1",
      title: "Portfolio & CMS Dashboard",
      slug: "portfolio-website",
      description:
        "Personal portfolio website and dynamic CMS dashboard built with Next.js 16, NeonDB PostgreSQL, Tailwind CSS v4, and Cloudflare R2.",
      thumbnailUrl: null,
      liveUrl: "https://tonmoysarker.com",
      githubUrl: "https://github.com/TonmoySarker-BD/Portfolio-TonmoySarker.com",
      techStack: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "Drizzle ORM"],
    },
  ];

  const projects =
    result.success && result.data && result.data.length > 0
      ? result.data
      : fallbackProjects;

  return (
    <div className="pt-28 pb-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Portfolio"
          title="All Projects"
          subtitle="A collection of web applications, client solutions, and experimental projects"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={{
                ...project,
                techStack: ((project.techStack || []) as string[]),
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
