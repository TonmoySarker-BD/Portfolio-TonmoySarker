import Image from "next/image";
import Link from "next/link";
import { getProfile } from "@/actions/profile";
import { SectionHeading } from "./section-heading";
import {
  MapPin,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Code2,
  Briefcase,
  GraduationCap,
} from "lucide-react";

export async function About() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;

  return (
    <section id="about" className="py-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Biography"
          title="About Me"
          subtitle="A quick introduction into my background, technical passion, and approach."
        />

        <div className="mt-14 grid md:grid-cols-12 gap-12 items-center mx-auto">
          {/* Avatar / Visual Card */}
          <div className="md:col-span-5">
            <div className="relative aspect-square max-w-sm mx-auto w-full rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/15 bg-white/90 dark:bg-[#0b0e18] hover:border-violet-500/50 dark:hover:border-violet-400/50 transition-colors shadow-sm group">
              {profile?.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile?.name || "Tonmoy Sarker"}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 400px"
                  priority
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary p-8 text-center">
                  <div className="w-24 h-24 rounded-full bg-primary/20 text-primary flex items-center justify-center text-3xl font-bold font-mono shadow-inner mb-4">
                    TS
                  </div>
                  <h4 className="font-semibold text-lg text-foreground">
                    {profile?.name || "Tonmoy Sarker"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {profile?.title || "Software Programmer"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Description Content */}
          <div className="md:col-span-7 space-y-6">
            <div className="space-y-2">
              <h3 className="text-3xl font-bold tracking-tight text-foreground">
               {profile?.name || "Tonmoy Sarker"}
              </h3>

              {/* Title or Position */}
              <p className="text-primary font-medium text-base">
                {profile?.title || "Software Programmer"}
              </p>

              {/* Location */}
              <div className="flex items-center text-muted-foreground gap-2 pt-1 text-sm">
                <MapPin size={16} className="text-primary shrink-0" />
                <span>
                  {profile?.location || "Bogura, Rajshahi, Bangladesh"}
                </span>
              </div>
              
              
            </div>

            <div className="prose prose-neutral max-w-none text-muted-foreground text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                {profile?.bio ||
                  "I am a passionate Software Programmer based in Bangladesh. I specialize in building robust, scalable web applications using modern technologies like Next.js, Node.js, and PostgreSQL. With a keen eye for detail and a drive for continuous learning, I strive to create software that not only works flawlessly but also provides an intuitive user experience."}
              </p>
            </div>

            {/* Social connect pills */}
            <div className="flex gap-3 pt-2">
              <Link
                href={
                  profile?.githubUrl || "https://github.com/TonmoySarker-BD"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-all shadow-xs"
                aria-label="GitHub"
              >
                <Github size={18} />
              </Link>
              <Link
                href={
                  profile?.linkedinUrl ||
                  "https://linkedin.com/in/tonmoysarkerbd"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-all shadow-xs"
                aria-label="LinkedIn"
              >
                <Linkedin size={18} />
              </Link>
              <Link
                href={
                  profile?.twitterUrl || "https://twitter.com/tonmoysarkerbd"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-all shadow-xs"
                aria-label="Twitter"
              >
                <Twitter size={18} />
              </Link>
              <Link
                href={
                  profile?.facebookUrl || "https://facebook.com/tonmoysarkerbd"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-all shadow-xs"
                aria-label="Facebook"
              >
                <Facebook size={18} />
              </Link>
            </div>

            {/* Quick Highlights */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl text-center shadow-xs transition-colors">
                <Code2 className="w-5 h-5 mx-auto text-primary mb-1" />
                <div className="text-xs text-muted-foreground font-medium">
                  Stack
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Full-Stack
                </div>
              </div>
              <div className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl text-center shadow-xs transition-colors">
                <Briefcase className="w-5 h-5 mx-auto text-primary mb-1" />
                <div className="text-xs text-muted-foreground font-medium">
                  Experience
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Cansoft Tech
                </div>
              </div>
              <div className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl text-center shadow-xs transition-colors">
                <GraduationCap className="w-5 h-5 mx-auto text-primary mb-1" />
                <div className="text-xs text-muted-foreground font-medium">
                  Education
                </div>
                <div className="text-sm font-semibold text-foreground">
                  BPI CST
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
