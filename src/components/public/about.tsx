import Image from "next/image";
import Link from "next/link";
import { getAboutConfig, getContactSocialConfig } from "@/actions/profile";
import { SectionHeading } from "./section-heading";
import { MapPin } from "lucide-react";
import {
  DEFAULT_ABOUT_CONFIG,
  DEFAULT_CONTACT_SOCIAL_CONFIG,
  DynamicLucideIcon,
  RenderSocialIcon,
} from "@/lib/portfolio-config";

export async function About() {
  const [aboutRes, contactRes] = await Promise.all([
    getAboutConfig(),
    getContactSocialConfig(),
  ]);

  const about = aboutRes.success && aboutRes.data ? aboutRes.data : DEFAULT_ABOUT_CONFIG;
  const contact =
    contactRes.success && contactRes.data
      ? contactRes.data
      : DEFAULT_CONTACT_SOCIAL_CONFIG;

  const fullName = [about.firstName, about.lastName].filter(Boolean).join(" ");
  const initials = (
    (about.firstName?.[0] || "") + (about.lastName?.[0] || "")
  ).toUpperCase();
  const displayLocation = about.location || contact.location;

  const hasContent = Boolean(
    fullName ||
      about.title ||
      about.description ||
      about.aboutImage ||
      about.highlights.length > 0
  );

  if (!hasContent) {
    return null;
  }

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
              {about.aboutImage ? (
                <Image
                  src={about.aboutImage}
                  alt={fullName}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 400px"
                  unoptimized
                  priority
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary p-8 text-center">
                  {initials && (
                    <div className="w-24 h-24 rounded-full bg-primary/20 text-primary flex items-center justify-center text-3xl font-bold font-mono shadow-inner mb-4">
                      {initials}
                    </div>
                  )}
                  {fullName && (
                    <h4 className="font-semibold text-lg text-foreground">{fullName}</h4>
                  )}
                  {about.title && (
                    <p className="text-xs text-muted-foreground mt-1">{about.title}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Description Content */}
          <div className="md:col-span-7 space-y-6">
            {(fullName || about.title) && (
              <div className="space-y-2">
                {fullName && (
                  <h3 className="text-2xl font-bold tracking-tight text-foreground">
                    Hello, I&apos;m {fullName}
                  </h3>
                )}
                {about.title && (
                  <p className="text-primary font-medium text-base">{about.title}</p>
                )}
              </div>
            )}

            {about.description && (
              <div className="prose prose-neutral max-w-none text-muted-foreground text-sm sm:text-base leading-relaxed space-y-3 whitespace-pre-line">
                <p>{about.description}</p>
              </div>
            )}

            {/* Dynamic Highlight Cards */}
            {about.highlights.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {about.highlights.map((card) => (
                  <div
                    key={card.id}
                    className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl text-center shadow-xs transition-colors"
                  >
                    <DynamicLucideIcon
                      name={card.icon}
                      size={20}
                      className="mx-auto text-primary mb-1"
                    />
                    <div className="text-xs text-muted-foreground font-medium">
                      {card.key}
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {card.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {displayLocation && (
              <div className="flex items-center text-muted-foreground gap-2 pt-1 text-sm">
                <MapPin size={16} className="text-primary shrink-0" />
                <span>{displayLocation}</span>
              </div>
            )}

            {/* Dynamic Social Links */}
            {contact.socials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {contact.socials.map((social) => (
                  <Link
                    key={social.id}
                    href={social.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:text-primary transition-all shadow-xs inline-flex items-center justify-center"
                    aria-label={social.name}
                    title={social.name}
                  >
                    <RenderSocialIcon social={social} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
