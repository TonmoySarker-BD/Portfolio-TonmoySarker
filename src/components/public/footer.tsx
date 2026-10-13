import { ArrowUp } from "lucide-react";

export async function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border/50 bg-muted/20">
      <div className="container mx-auto px-6 md:px-10 pt-6 pb-24 lg:pb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Copyright */}
        <p className="text-xs text-muted-foreground">
          © {year} All rights reserved by
          <span className="font-medium text-foreground">Tonmoy Sarker</span>
        </p>

        {/* Back to top */}
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors group"
        >
          Back to top
          <ArrowUp
            size={13}
            className="group-hover:-translate-y-0.5 transition-transform"
          />
        </a>
      </div>
    </footer>
  );
}
