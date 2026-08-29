import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Github } from "lucide-react";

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
    <div className="group bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
      <Link href={`/projects/${project.slug}`} className="block relative aspect-video overflow-hidden bg-muted">
        {project.thumbnailUrl ? (
          <Image
            src={project.thumbnailUrl}
            alt={project.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-muted text-muted-foreground">
            No Image
          </div>
        )}
      </Link>
      
      <div className="p-5 flex flex-col h-full">
        <Link href={`/projects/${project.slug}`} className="block">
          <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
            {project.title}
          </h3>
        </Link>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">
          {project.description}
        </p>
        
        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.techStack?.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 bg-secondary text-secondary-foreground rounded text-xs font-medium"
            >
              {tech}
            </span>
          ))}
          {project.techStack?.length > 3 && (
            <span className="px-2 py-0.5 bg-secondary text-secondary-foreground rounded text-xs font-medium">
              +{project.techStack.length - 3}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border">
          {project.liveUrl && (
            <Link
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors"
            >
              <ExternalLink size={16} />
              <span>Live Preview</span>
            </Link>
          )}
          {project.githubUrl && (
            <Link
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors ml-auto"
            >
              <Github size={16} />
              <span>Source</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
