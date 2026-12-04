import Image from "next/image";
import { DynamicLucideIcon, type AboutConfig } from "@/lib/portfolio-config";

interface AboutContentProps {
  about: AboutConfig;
}

/**
 * Shared About layout used by the public site and the dashboard live preview.
 */
export function AboutContent({ about }: AboutContentProps) {
  const fullName = [about.firstName, about.lastName].filter(Boolean).join(" ");
  const initials = (
    (about.firstName?.[0] || "") + (about.lastName?.[0] || "")
  ).toUpperCase();
  const highlights = about.highlights.filter((h) => h.key || h.value);

  return (
    <div className="grid md:grid-cols-12 gap-5 lg:gap-8 items-stretch">
      {/* Portrait */}
      <div className="md:col-span-5">
        <div className="relative aspect-3/4 md:aspect-auto md:h-full w-full max-w-sm md:max-w-none mx-auto rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/15 bg-white/90 dark:bg-[#0b0e18] shadow-sm">
          {about.aboutImage ? (
            <Image
              src={about.aboutImage}
              alt={fullName || "About"}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 480px"
              unoptimized
              priority
            />
          ) : (
            <div className="w-full h-full min-h-72 flex flex-col items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary p-8 text-center">
              {initials && (
                <div className="w-24 h-24 rounded-full bg-primary/20 text-primary flex items-center justify-center text-3xl font-bold font-mono mb-4">
                  {initials}
                </div>
              )}
              {fullName && (
                <h4 className="font-semibold text-lg text-foreground">{fullName}</h4>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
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
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {about.description}
          </p>
        )}

        {/* Highlight cards — 2 per row */}
        {highlights.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {highlights.map((card) => (
              <div
                key={card.id}
                className="flex items-center gap-3 p-3.5 rounded-xl bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/12 hover:border-primary/40 transition-colors"
              >
                <div className="w-10 h-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <DynamicLucideIcon name={card.icon} size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{card.key}</p>
                  <p className="text-sm font-semibold text-foreground leading-snug">
                    {card.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
