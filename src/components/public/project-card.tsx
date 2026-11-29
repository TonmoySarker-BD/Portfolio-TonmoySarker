"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  Github,
  FolderKanban,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Star,
} from "lucide-react";

export type ProjectCardData = {
  id?: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  techStack: string[];
  featured?: boolean | null;
  sortOrder?: number | null;
};

type ProjectCardProps = {
  project: ProjectCardData;
  index?: number;
  totalCount?: number;
  onEdit?: () => void;
  onDelete?: () => void;
  onMove?: (direction: -1 | 1) => void;
};

export function ProjectCard({
  project,
  index = 0,
  totalCount = 0,
  onEdit,
  onDelete,
  onMove,
}: ProjectCardProps) {
  const isDashboard = Boolean(onEdit || onDelete || onMove);
  const serialNum = String(project.sortOrder ?? index + 1).padStart(2, "0");

  return (
    <div className="group relative bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:border-violet-500/50 dark:hover:border-violet-400/50 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
      {/* Thumbnail + Compact Dashboard Overlay Controls */}
      <div className="relative aspect-video overflow-hidden bg-slate-100/80 dark:bg-[#0a0d18] border-b border-slate-200/80 dark:border-white/10">
        {isDashboard && (
          <>
            <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 pointer-events-none">
              <span className="px-2 py-0.5 rounded-lg bg-slate-900/75 dark:bg-black/75 text-white backdrop-blur-md font-mono text-[11px] font-bold shadow-xs">
                #{serialNum}
              </span>
              {project.featured && (
                <span
                  className="h-6 w-6 rounded-lg bg-amber-500/95 text-white inline-flex items-center justify-center shadow-xs pointer-events-auto"
                  title="Featured on Homepage"
                  aria-label="Featured on Homepage"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                </span>
              )}
            </div>

            <div className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-0.5 p-1 rounded-xl bg-white/95 dark:bg-[#0b0e18]/90 backdrop-blur-md border border-slate-200/80 dark:border-white/15 shadow-sm">
              {onMove && (
                <>
                  <button
                    type="button"
                    onClick={() => onMove(-1)}
                    disabled={index === 0}
                    className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-30"
                    title="Move earlier"
                    aria-label="Move earlier"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(1)}
                    disabled={index >= totalCount - 1}
                    className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-30"
                    title="Move later"
                    aria-label="Move later"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              {onMove && (onEdit || onDelete) && (
                <span className="w-px h-3.5 bg-slate-200 dark:bg-white/15 mx-0.5" />
              )}

              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-primary/10 hover:text-primary transition-colors"
                  title="Edit project"
                  aria-label="Edit project"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors"
                  title="Delete project"
                  aria-label="Delete project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}

        <Link href={`/projects/${project.slug}`} className="block w-full h-full">
          {project.thumbnailUrl ? (
            <Image
              src={project.thumbnailUrl}
              alt={project.title}
              fill
              unoptimized
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center shadow-inner">
                <FolderKanban size={24} />
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* Content Area */}
      <div className="p-6 flex flex-col flex-1">
        <Link href={`/projects/${project.slug}`} className="block">
          <h3 className="text-xl font-bold tracking-tight mb-2 text-foreground group-hover:text-primary transition-colors">
            {project.title}
          </h3>
        </Link>

        {project.description && (
          <p className="text-muted-foreground text-sm line-clamp-2 mb-5 leading-relaxed grow">
            {project.description}
          </p>
        )}

        {/* Tech Stack Pills */}
        {project.techStack?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.techStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 bg-secondary dark:bg-white/6 text-secondary-foreground dark:text-slate-200 dark:border dark:border-white/10 rounded-md text-xs font-medium"
              >
                {tech}
              </span>
            ))}
            {project.techStack.length > 4 && (
              <span className="px-2 py-1 bg-secondary/60 dark:bg-white/4 text-muted-foreground dark:border dark:border-white/10 rounded-md text-xs font-medium">
                +{project.techStack.length - 4}
              </span>
            )}
          </div>
        )}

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

export function ProjectGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl overflow-hidden animate-pulse flex flex-col"
        >
          <div className="relative aspect-video bg-slate-200/80 dark:bg-white/10 border-b border-slate-200/80 dark:border-white/10">
            <div className="absolute top-2.5 left-2.5 h-5 w-9 rounded-lg bg-slate-300/80 dark:bg-white/15" />
            <div className="absolute top-2.5 right-2.5 h-7 w-28 rounded-xl bg-slate-300/80 dark:bg-white/15" />
          </div>

          <div className="p-6 space-y-4">
            <div className="h-6 w-3/4 rounded-lg bg-slate-200/80 dark:bg-white/10" />

            <div className="space-y-2">
              <div className="h-3.5 w-full rounded bg-slate-200/70 dark:bg-white/10" />
              <div className="h-3.5 w-5/6 rounded bg-slate-200/65 dark:bg-white/10" />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <div className="h-6 w-16 rounded-md bg-slate-200/70 dark:bg-white/10" />
              <div className="h-6 w-20 rounded-md bg-slate-200/70 dark:bg-white/10" />
              <div className="h-6 w-24 rounded-md bg-slate-200/70 dark:bg-white/10" />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border dark:border-white/10">
              <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-white/10" />
              <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-white/10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
