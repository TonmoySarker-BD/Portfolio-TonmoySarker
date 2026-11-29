import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Github, Calendar } from "lucide-react";
import { getProjectBySlug } from "@/actions/projects";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);
  
  if (!result.success || !result.data) {
    return { title: "Project Not Found" };
  }

  const project = result.data;

  return {
    title: `${project.title} | Tonmoy Sarker`,
    description: project.description || `Details about ${project.title}`,
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);

  if (!result.success || !result.data) {
    notFound();
  }
  
  const project = result.data;

  return (
    <article className="pt-24 pb-20">
      <div className="container px-4 md:px-6 max-w-4xl mx-auto">
        <Link 
          href="/projects" 
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={16} />
          Back to Projects
        </Link>
        
        <header className="mb-10 space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{project.title}</h1>
          <p className="text-xl text-muted-foreground">{project.description}</p>
          
          <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-border dark:border-white/15">
            {project.createdAt && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar size={16} />
                <span>{new Date(project.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              </div>
            )}
            
            <div className="flex items-center gap-3 ml-auto">
              {project.githubUrl && (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 bg-secondary dark:bg-[#0b0e18] text-secondary-foreground border border-transparent dark:border-white/15 dark:hover:border-violet-400/50 rounded-xl text-sm font-medium hover:bg-secondary/80 transition-colors"
                >
                  <Github size={16} />
                  Code
                </Link>
              )}
              {project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  <ExternalLink size={16} />
                  Live Preview
                </Link>
              )}
            </div>
          </div>
        </header>

        {project.thumbnailUrl && (
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-muted dark:bg-[#0b0e18] mb-12 border border-border dark:border-white/15 shadow-sm">
            <Image
              src={project.thumbnailUrl}
              alt={project.title}
              fill
              unoptimized
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-3 prose prose-neutral dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-primary hover:prose-a:text-primary/80">
            {/* If longDescription is markdown, you'd parse it here. For now just render text. */}
            <div className="whitespace-pre-wrap leading-relaxed">
              {project.longDescription || project.description}
            </div>
          </div>
          
          <aside className="space-y-8">
            <div className="bg-muted/50 dark:bg-[#0b0e18] p-6 rounded-2xl border border-border dark:border-white/15 hover:border-primary/40 dark:hover:border-violet-400/50 transition-colors">
              <h3 className="font-semibold text-lg mb-4">Tech Stack</h3>
              <div className="flex flex-wrap gap-2">
                {(project.techStack as string[] || []).map((tech: string) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 bg-background dark:bg-[#0a0d18] border border-border dark:border-white/15 rounded-lg text-sm font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
