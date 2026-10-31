import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Github, FolderKanban } from "lucide-react";

type ProjectProps = {
  project: {
    title: string;
    slug: string;
    description: string | null;
    thumbnailUrl: string | null;
    liveUrl: string | null;
    githubUrl: string | null;
    techStack: string[];
  };
};

export function ProjectCard({ project }: ProjectProps) {
  return (
    <div className="group bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:border-violet-500/50 dark:hover:border-violet-400/50 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
      {/* Thumbnail or Gradient Fallback */}
      <Link
        href={`/projects/${project.slug}`}
        className="block relative aspect-video overflow-hidden bg-slate-100/80 dark:bg-[#0a0d18] border-b border-slate-200/80 dark:border-white/10"
      >
        {project.thumbnailUrl ? (
          <Image
            src={project.thumbnailUrl}
            alt={project.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-2 shadow-inner">
              <FolderKanban size={24} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">Featured Project</span>
          </div>
        )}
      </Link>

      {/* Content Area */}
      <div className="p-6 flex flex-col flex-1">
        <Link href={`/projects/${project.slug}`} className="block">
          <h3 className="text-xl font-bold tracking-tight mb-2 text-foreground group-hover:text-primary transition-colors">
            {project.title}
          </h3>
        </Link>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-5 leading-relaxed flex-grow">
          {project.description || "Click to explore this project, tech stack details, and live implementation."}
        </p>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.techStack?.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 bg-secondary dark:bg-white/[0.06] text-secondary-foreground dark:text-slate-200 dark:border dark:border-white/10 rounded-md text-xs font-medium"
            >
              {tech}
            </span>
          ))}
          {project.techStack?.length > 4 && (
            <span className="px-2 py-1 bg-secondary/60 dark:bg-white/[0.04] text-muted-foreground dark:border dark:border-white/10 rounded-md text-xs font-medium">
              +{project.techStack.length - 4}
            </span>
          )}
        </div>

        {/* Action Links */}
        <div className="flex items-center justify-between pt-4 border-t border-border dark:border-white/10 mt-auto text-sm">
          {project.liveUrl ? (
            <Link
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline underline-offset-4 transition-colors"
            >
              <ExternalLink size={15} />
              <span>Live Demo</span>
            </Link>
          ) : (
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              View Details
            </Link>
          )}

          {project.githubUrl && (
            <Link
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors ml-auto"
            >
              <Github size={15} />
              <span>Source</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
