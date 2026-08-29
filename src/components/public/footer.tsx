import Link from "next/link";
import { Github, Linkedin, Twitter, Facebook, ArrowUp } from "lucide-react";
import { getProfile } from "@/actions/profile";

export async function Footer() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/50 border-t border-border pt-12 pb-8">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          
          <div className="text-center md:text-left">
            <Link href="/" className="text-2xl font-bold text-primary font-mono tracking-tighter inline-block mb-2">
              TS.
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm">
              Building pixel-perfect, engaging, and accessible digital experiences.
            </p>
          </div>
          
          <div className="flex gap-4">
            <Link
              href={profile?.githubUrl || "https://github.com/TonmoySarker-BD"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
              aria-label="GitHub"
            >
              <Github size={18} />
            </Link>
            <Link
              href={profile?.linkedinUrl || "https://linkedin.com/in/tonmoysarkerbd"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={18} />
            </Link>
            <Link
              href={profile?.twitterUrl || "https://twitter.com/tonmoysarkerbd"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
              aria-label="Twitter"
            >
              <Twitter size={18} />
            </Link>
            <Link
              href={profile?.facebookUrl || "https://facebook.com/tonmoysarkerbd"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
              aria-label="Facebook"
            >
              <Facebook size={18} />
            </Link>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border/50 text-sm text-muted-foreground gap-4">
          <p>
            &copy; {currentYear} Tonmoy Sarker. Made with <span className="text-destructive">❤️</span>
          </p>
          
          <a 
            href="#top" 
            className="flex items-center gap-1.5 hover:text-primary transition-colors group"
          >
            <span>Back to top</span>
            <ArrowUp size={16} className="group-hover:-translate-y-1 transition-transform" />
          </a>
        </div>
      </div>
    </footer>
  );
}
