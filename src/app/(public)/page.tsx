import Link from "next/link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { Hero } from "@/components/public/hero";
import { About } from "@/components/public/about";
import { SkillsSection } from "@/components/public/skills-section";
import { Timeline } from "@/components/public/timeline";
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
    getProfile()
  ]);

  const featuredProjects = projectsResult.success ? projectsResult.data : [];
  const featuredPhotos = photosResult.success ? photosResult.data : [];
  const profile = profileResult.success ? profileResult.data : null;

  return (
    <>
      <div id="top"></div>
      <Hero />
      <About />
      <SkillsSection />
      
      {/* Featured Projects Section */}
      <section id="projects" className="py-20">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-12">
            <SectionHeading title="Featured Projects" subtitle="Some of my recent work" align="left" />
            <Link 
              href="/projects" 
              className="group flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4"
            >
              View All Projects 
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          {featuredProjects && featuredProjects.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={{...project, techStack: (project.techStack || []) as string[]}} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-12">Projects coming soon.</p>
          )}
        </div>
      </section>

      <Timeline />

      {/* Featured Photos Section */}
      <section id="photos" className="py-20">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-12">
            <SectionHeading title="Photography" subtitle="Moments captured through my lens" align="left" />
            <Link 
              href="/photos" 
              className="group flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4"
            >
              View All Photos
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          {featuredPhotos && featuredPhotos.length > 0 ? (
            <PhotoGrid photos={featuredPhotos} />
          ) : (
            <p className="text-muted-foreground text-center py-12">Photos coming soon.</p>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <SectionHeading title="Get In Touch" subtitle="Have a project in mind or want to say hi?" />
          
          <div className="mt-16 grid md:grid-cols-5 gap-12 max-w-6xl mx-auto">
            <div className="md:col-span-2 space-y-8">
              <div>
                <h3 className="text-2xl font-bold mb-4">Let&apos;s talk about everything!</h3>
                <p className="text-muted-foreground leading-relaxed">
                  I&apos;m currently available for freelance work and new opportunities. 
                  Whether you have a question or just want to say hi, I&apos;ll try my best to get back to you!
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-full shrink-0">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">Email</h4>
                    <a href={`mailto:${profile?.email || 'tonmoysarkerbd@gmail.com'}`} className="text-muted-foreground hover:text-primary transition-colors">
                      {profile?.email || 'tonmoysarkerbd@gmail.com'}
                    </a>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-full shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">Location</h4>
                    <p className="text-muted-foreground">
                      {profile?.location || 'Bogura, Rajshahi, Bangladesh'}
                    </p>
                  </div>
                </div>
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
