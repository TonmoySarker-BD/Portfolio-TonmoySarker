import Image from "next/image";
import Link from "next/link";
import { getProfile } from "@/actions/profile";
import { SectionHeading } from "./section-heading";
import { MapPin, Github, Linkedin, Twitter, Facebook } from "lucide-react";

export async function About() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;

  return (
    <section id="about" className="py-20 bg-muted/30">
      <div className="container px-4 md:px-6">
        <SectionHeading title="About Me" subtitle="Get to know me better" />
        
        <div className="mt-12 grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          <div className="relative aspect-square max-w-md mx-auto md:mx-0 w-full rounded-2xl overflow-hidden border bg-card">
            <Image
              src={profile?.avatarUrl || "/placeholder-avatar.jpg"}
              alt={profile?.name || "Tonmoy Sarker"}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Hello, I&apos;m {profile?.name || "Tonmoy Sarker"}</h3>
              <p className="text-primary font-medium">{profile?.title || "Software Programmer at Cansoft Technology"}</p>
            </div>
            
            <div className="prose prose-neutral max-w-none text-muted-foreground">
              <p>
                {profile?.bio || 
                "I am a passionate Software Programmer based in Bangladesh. I specialize in building robust, scalable web applications using modern technologies like Next.js, Node.js, and PostgreSQL. With a keen eye for detail and a drive for continuous learning, I strive to create software that not only works flawlessly but also provides an intuitive user experience."}
              </p>
            </div>

            <div className="flex items-center text-muted-foreground gap-2">
              <MapPin size={18} className="text-primary" />
              <span>{profile?.location || "Bogura, Rajshahi, Bangladesh"}</span>
            </div>

            <div className="flex gap-4 pt-4">
              {(!profile || profile.githubUrl) && (
                <Link
                  href={profile?.githubUrl || "https://github.com/TonmoySarker-BD"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
                  aria-label="GitHub"
                >
                  <Github size={20} />
                </Link>
              )}
              {(!profile || profile.linkedinUrl) && (
                <Link
                  href={profile?.linkedinUrl || "https://linkedin.com/in/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={20} />
                </Link>
              )}
              {(!profile || profile.twitterUrl) && (
                <Link
                  href={profile?.twitterUrl || "https://twitter.com/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter size={20} />
                </Link>
              )}
              {(!profile || profile.facebookUrl) && (
                <Link
                  href={profile?.facebookUrl || "https://facebook.com/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook size={20} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
