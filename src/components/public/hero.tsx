import Link from "next/link";
import { getProfile } from "@/actions/profile";
import { ArrowRight, Download, Mail } from "lucide-react";

export async function Hero() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;

  return (
    <section className="min-h-[92vh] flex items-center justify-center pt-24 pb-16 overflow-hidden relative">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in-up">
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter text-foreground">
              Hi, I&apos;m{" "}
              <span className="text-primary">
                {profile?.name || "Tonmoy Sarker"}
              </span>
            </h1>
            <h2 className="text-xl sm:text-2xl text-muted-foreground font-medium">
              {profile?.title || "Software Programmer at Cansoft Technology"}
            </h2>
          </div>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {profile?.bio ||
              "I build pixel-perfect, engaging, and accessible digital experiences. Experienced in modern web technologies with a focus on scalable architecture and clean design."}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/resume"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-all shadow-sm hover:shadow"
            >
              <Download size={16} />
              My Resume
            </Link>
            <Link
              href="/#contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-medium text-foreground bg-card border border-border rounded-lg hover:bg-accent hover:text-primary transition-all shadow-xs"
            >
              <Mail size={16} />
              Contact Me
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative gradient accents */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-primary/10 rounded-full blur-[100px] -z-10" />
      </div>
    </section>
  );
}
