import { Metadata } from "next";
import { Mail, MapPin, Github, Linkedin, Twitter, Facebook } from "lucide-react";
import { ContactForm } from "@/components/public/contact-form";
import { SectionHeading } from "@/components/public/section-heading";
import { getProfile } from "@/actions/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Tonmoy Sarker for freelance work or any inquiries.",
};

export default async function ContactPage() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;

  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading title="Get In Touch" subtitle="Let&apos;s work together!" />
        
        <div className="mt-16 grid md:grid-cols-5 gap-12 max-w-6xl mx-auto">
          <div className="md:col-span-2 space-y-10">
            <div>
              <h3 className="text-2xl font-bold mb-4">Contact Information</h3>
              <p className="text-muted-foreground leading-relaxed">
                Fill out the form and I will get back to you within 24 hours. 
                You can also reach me directly via email or social media.
              </p>
            </div>
            
            <div className="space-y-6">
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

            <div>
              <h4 className="font-semibold text-lg mb-4">Follow Me</h4>
              <div className="flex gap-4">
                <a
                  href={profile?.githubUrl || "https://github.com/TonmoySarker-BD"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-colors"
                  aria-label="GitHub"
                >
                  <Github size={20} />
                </a>
                <a
                  href={profile?.linkedinUrl || "https://linkedin.com/in/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={20} />
                </a>
                <a
                  href={profile?.twitterUrl || "https://twitter.com/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter size={20} />
                </a>
                <a
                  href={profile?.facebookUrl || "https://facebook.com/tonmoysarkerbd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook size={20} />
                </a>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-3">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
