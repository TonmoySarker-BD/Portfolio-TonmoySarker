import Link from "next/link";
import { getProfile } from "@/actions/profile";

export async function Hero() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;

  return (
    <section className="min-h-[90vh] flex items-center justify-center pt-20 pb-12 overflow-hidden relative">
      <div className="container px-4 md:px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in-up">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter">
              Hi, I&apos;m <span className="text-primary">{profile?.name || "Tonmoy Sarker"}</span>
            </h1>
            <h2 className="text-xl md:text-2xl text-muted-foreground font-medium">
              {profile?.title || "Software Programmer at Cansoft Technology"}
            </h2>
          </div>
          
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {profile?.bio || "I build pixel-perfect, engaging, and accessible digital experiences. Experienced in modern web technologies with a focus on scalable architecture and clean design."}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/#contact"
              className="w-full sm:w-auto px-8 py-3 text-sm font-medium text-primary bg-background border border-primary rounded-md hover:bg-primary/5 transition-colors"
            >
              Contact Me
            </Link>
            <Link
              href="/resume"
              className="w-full sm:w-auto px-8 py-3 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 transition-colors"
            >
              Download Resume
            </Link>
          </div>
        </div>
      </div>
      
      {/* Optional geometric accent */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      </div>
    </section>
  );
}
