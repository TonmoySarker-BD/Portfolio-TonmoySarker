import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone, Github, Linkedin } from "lucide-react";
import { Hero } from "@/components/public/hero";
import { About } from "@/components/public/about";
import { SkillsSection } from "@/components/public/skills-section";
import { ExperienceSection } from "@/components/public/experience-section";
import { EducationSection } from "@/components/public/education-section";
import { ProjectCard } from "@/components/public/project-card";
import { PhotoGrid } from "@/components/public/photo-grid";
import { ContactForm } from "@/components/public/contact-form";
import { SectionHeading } from "@/components/public/section-heading";
import { getFeaturedProjects } from "@/actions/projects";
import { getFeaturedPhotos } from "@/actions/photos";
import { getProfile } from "@/actions/profile";

export default async function HomePage() {
  const [projectsResult, photosResult, profileResult] = await Promise.all([
    getFeaturedProjects(),
    getFeaturedPhotos(6),
    getProfile(),
  ]);

  // Fallback projects if DB has not been seeded yet
  const fallbackProjects = [
    {
      id: "project-1",
      title: "Portfolio & CMS Dashboard",
      slug: "portfolio-website",
      description:
        "Modern developer portfolio and dynamic CMS dashboard built with Next.js 16, NeonDB PostgreSQL, Drizzle ORM, and Cloudflare R2.",
      thumbnailUrl: null,
      liveUrl: "https://tonmoysarker.com",
      githubUrl: "https://github.com/TonmoySarker-BD/Portfolio-TonmoySarker.com",
      techStack: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "Drizzle ORM"],
    },
  ];

  const featuredProjects =
    projectsResult.success && projectsResult.data && projectsResult.data.length > 0
      ? projectsResult.data
      : fallbackProjects;

  const featuredPhotos = photosResult.success ? photosResult.data || [] : [];
  const profile = profileResult.success ? profileResult.data : null;

  return (
    <>
      <div id="top" />
      <Hero />
      <About />
      <SkillsSection />

      {/* Featured Projects Section */}
      <section id="projects" className="py-24">
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="Portfolio"
            title="Featured Projects"
            subtitle="Selected software engineering projects and applications"
            action={
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4 text-sm"
              >
                View All Projects
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            }
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProjects.map((project) => (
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
      </section>

      {/* Separate Work Experience Section */}
      <ExperienceSection />

      {/* Separate Education Section */}
      <EducationSection />

      {/* Featured Photos Section */}
      {featuredPhotos.length > 0 && (
        <section id="photos" className="py-24">
          <div className="container mx-auto px-4 md:px-6">
            <SectionHeading
              eyebrow="Visual Stories"
              title="Photography & Moments"
              subtitle="Captured impressions, events, and perspectives"
              action={
                <Link
                  href="/photos"
                  className="group inline-flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4 text-sm"
                >
                  View Full Gallery
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              }
            />

            <PhotoGrid photos={featuredPhotos} />
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="py-24">
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="Connect"
            title="Get In Touch"
            subtitle="Have a project in mind, a question, or want to explore collaboration?"
          />

          <div className="mt-16 grid md:grid-cols-5 gap-12 max-w-5xl mx-auto">
            <div className="md:col-span-2 space-y-8">
              <div>
                <h3 className="text-2xl font-bold mb-3 tracking-tight text-foreground">
                  Let&apos;s build something great together.
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  I&apos;m currently available for freelance work, consulting, and full-time opportunities.
                  Feel free to send a message and I&apos;ll get back to you promptly!
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-primary/10 text-primary rounded-lg shrink-0">
                    <Mail size={18} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Email</h4>
                    <a
                      href={`mailto:${profile?.email || "tonmoysarkerbd@gmail.com"}`}
                      className="text-muted-foreground hover:text-primary transition-colors text-xs sm:text-sm"
                    >
                      {profile?.email || "tonmoysarkerbd@gmail.com"}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-primary/10 text-primary rounded-lg shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Location</h4>
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      {profile?.location || "Bogura, Rajshahi, Bangladesh"}
                    </p>
                  </div>
                </div>

                {profile?.phone && (
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 bg-primary/10 text-primary rounded-lg shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Phone</h4>
                      <p className="text-muted-foreground text-xs sm:text-sm">{profile.phone}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Social connect pills */}
              <div className="pt-2 flex gap-3">
                <Link
                  href={profile?.githubUrl || "https://github.com/TonmoySarker-BD"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-colors text-muted-foreground"
                  aria-label="GitHub Profile"
                >
                  <Github size={18} />
                </Link>
                <Link
                  href={profile?.linkedinUrl || "https://linkedin.com/in/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-colors text-muted-foreground"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin size={18} />
                </Link>
              </div>
            </div>

            <div className="md:col-span-3">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
