"use client";

import Image from "next/image";
import { ArrowUpRight, Edit, Trash2, Globe } from "lucide-react";
import { TechIcon } from "./tech-icons";
import type { Experience, Skill } from "@/types";

const ACCENT_PALETTES = [
  {
    accentColor: "text-blue-500",
    dotColor: "bg-blue-500",
    bgColor: "bg-blue-500/8 border-blue-500/20",
  },
  {
    accentColor: "text-violet-500",
    dotColor: "bg-violet-500",
    bgColor: "bg-violet-500/8 border-violet-500/20",
  },
  {
    accentColor: "text-emerald-500",
    dotColor: "bg-emerald-500",
    bgColor: "bg-emerald-500/8 border-emerald-500/20",
  },
  {
    accentColor: "text-amber-500",
    dotColor: "bg-amber-500",
    bgColor: "bg-amber-500/8 border-amber-500/20",
  },
];

function unescapeFormattingHtml(raw: string): string {
  return raw.replace(
    /&lt;(\/?(?:strong|b|em|i|u|ul|ol|li|p|br|h[1-6]|a|span)(?:\s[^&]*)?)&gt;/gi,
    "<$1>"
  );
}

function hasBlockHtmlTags(text: string): boolean {
  return /<\/?(?:ul|ol|li|p|div|h[1-6]|blockquote)\b[^>]*>/i.test(text);
}

interface ExperienceListProps {
  experiences: Experience[];
  allSkills?: Skill[];
  onEdit?: (exp: Experience) => void;
  onDelete?: (id: string) => void;
}

export function ExperienceList({
  experiences,
  allSkills = [],
  onEdit,
  onDelete,
}: ExperienceListProps) {
  const isDashboard = Boolean(onEdit || onDelete);

  // Map skill name (lowercase) -> skill logoUrl for custom uploaded skill icons
  const skillLogoMap = new Map<string, string>();
  for (const s of allSkills) {
    if (s.logoUrl) {
      skillLogoMap.set(s.name.toLowerCase().trim(), s.logoUrl);
    }
  }

  // Ensure highest sortOrder (Serial No) appears at the top
  const sortedExperiences = [...experiences].sort(
    (a, b) => (b.sortOrder ?? 0) - (a.sortOrder ?? 0)
  );

  return (
    <div className="space-y-0 mx-auto">
      {sortedExperiences.map((exp, index) => {
        const palette = ACCENT_PALETTES[index % ACCENT_PALETTES.length];
        const serialNum = String(
          exp.sortOrder && exp.sortOrder > 0
            ? exp.sortOrder
            : sortedExperiences.length - index
        ).padStart(2, "0");
        const initials =
          exp.company
            ?.split(/\s+/)
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "CO";

        const stack = Array.isArray(exp.techStack) ? exp.techStack : [];
        const rawDesc = unescapeFormattingHtml((exp.description ?? "").trim());
        const isBlockHtmlDesc = hasBlockHtmlTags(rawDesc);
        const plainBullets = !isBlockHtmlDesc
          ? rawDesc
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

        const isLast = index === sortedExperiences.length - 1;

        return (
          <div
            key={exp.id}
            className={`group relative grid grid-cols-1 md:grid-cols-[250px_1fr] gap-0 ${
              !isLast ? "border-b-2 border-slate-300 dark:border-white/25" : ""
            }`}
          >
            {/* ── LEFT COLUMN: Serial No + Company Meta ── */}
            <div className="md:border-r-2 border-slate-300 dark:border-white/25 py-10 md:pr-6 flex flex-col gap-5">
              {/* Big ordinal serial number */}
              <span
                className={`font-mono text-6xl font-black leading-none select-none ${palette.accentColor} opacity-15 group-hover:opacity-30 transition-opacity duration-300`}
              >
                {serialNum}
              </span>

              {/* Company Logo + Name + Employment Type */}
              <div className="flex items-center gap-3.5">
                {exp.logoUrl ? (
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-border/80 shrink-0 bg-background shadow-2xs">
                    <Image
                      src={exp.logoUrl}
                      alt={exp.company}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 font-bold font-mono text-sm ${palette.bgColor} ${palette.accentColor}`}
                  >
                    {initials}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  {exp.companyUrl ? (
                    <a
                      href={exp.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 max-w-full text-sm font-bold leading-snug hover:underline ${palette.accentColor}`}
                    >
                      <span className="truncate">{exp.company}</span>
                      <Globe className="w-3 h-3 shrink-0 opacity-75" />
                    </a>
                  ) : (
                    <p className={`text-sm font-bold leading-snug truncate ${palette.accentColor}`}>
                      {exp.company}
                    </p>
                  )}
                  {(exp.employmentType || exp.workType) && (
                    <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                      {exp.employmentType
                        ? exp.employmentType.replace(/\s+Employment$/i, "")
                        : "Full-Time"}
                      {exp.workType ? ` (${exp.workType})` : ""}
                    </p>
                  )}
                </div>
              </div>

              {/* Date Range (One Line) */}
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                  Period
                </p>
                <p className="text-sm font-medium text-foreground tabular-nums flex flex-wrap items-center gap-1.5">
                  <span>{exp.startDate} —</span>
                  {exp.isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-500 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                      Present
                    </span>
                  ) : (
                    <span>{exp.endDate || "Present"}</span>
                  )}
                </p>
              </div>

              {/* Location */}
              {exp.location && (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                    Location
                  </p>
                  <p className="text-sm text-foreground">{exp.location}</p>
                </div>
              )}
            </div>

            {/* ── RIGHT COLUMN: Role Details, HTML Description & Stack ── */}
            <div className="py-10 md:pl-10 flex flex-col gap-7">
              {/* Role Title Row + Actions */}
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
                  {exp.role}
                </h3>

                {isDashboard ? (
                  <div className="flex items-center gap-2 shrink-0">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(exp)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors shadow-2xs"
                        title="Edit Experience"
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(exp.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                        title="Delete Experience"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    )}
                  </div>
                ) : exp.companyUrl ? (
                  <a
                    href={exp.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Visit ${exp.company}`}
                    className={`p-2 rounded-xl border ${palette.bgColor} shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                  >
                    <ArrowUpRight size={16} className={palette.accentColor} />
                  </a>
                ) : (
                  <div
                    className={`p-2 rounded-xl border ${palette.bgColor} shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                  >
                    <ArrowUpRight size={16} className={palette.accentColor} />
                  </div>
                )}
              </div>

              {/* Description & Responsibilities (HTML supported + plain-text fallback) */}
              {rawDesc &&
                (isBlockHtmlDesc ? (
                  <div
                    className="text-sm sm:text-base text-muted-foreground leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-2 [&_li]:leading-relaxed [&_strong]:text-foreground [&_strong]:font-semibold [&_b]:text-foreground [&_a]:text-primary [&_a]:underline [&_h3]:text-foreground [&_h3]:font-bold [&_h4]:text-foreground [&_h4]:font-semibold"
                    dangerouslySetInnerHTML={{ __html: rawDesc }}
                  />
                ) : (
                  plainBullets.length > 0 && (
                    <ul className="space-y-3">
                      {plainBullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span
                            className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${palette.dotColor}`}
                          />
                          <p
                            className="text-sm sm:text-base text-muted-foreground leading-relaxed [&_strong]:text-foreground [&_strong]:font-semibold [&_b]:text-foreground [&_em]:italic [&_i]:italic [&_a]:text-primary [&_a]:underline"
                            dangerouslySetInnerHTML={{ __html: bullet }}
                          />
                        </li>
                      ))}
                    </ul>
                  )
                ))}

              {/* Ordered Tech Stack Row */}
              {stack.length > 0 && (
                <div className="space-y-3 pt-2 border-t-2 border-slate-300 dark:border-white/20">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                    Stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {stack.map((tech) => {
                      const customLogo = skillLogoMap.get(tech.toLowerCase().trim());
                      return (
                        <div
                          key={tech}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium bg-white/90 dark:bg-[#0b0e18] text-secondary-foreground border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 hover:bg-primary/5 transition-colors"
                        >
                          {customLogo ? (
                            <span className="relative w-3.5 h-3.5 shrink-0 inline-block overflow-hidden">
                              <Image
                                src={customLogo}
                                alt={tech}
                                fill
                                className="object-contain"
                                unoptimized
                              />
                            </span>
                          ) : (
                            <TechIcon name={tech} className="w-3.5 h-3.5" />
                          )}
                          {tech}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ExperienceListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-0 mx-auto">
      {Array.from({ length: count }).map((_, idx) => {
        const isLast = idx === count - 1;
        return (
          <div
            key={idx}
            className={`grid grid-cols-1 md:grid-cols-[250px_1fr] gap-0 animate-pulse ${
              !isLast ? "border-b-2 border-slate-300 dark:border-white/25" : ""
            }`}
          >
            {/* Left column shimmer */}
            <div className="md:border-r-2 border-slate-300 dark:border-white/25 py-10 md:pr-6 flex flex-col gap-5">
              <div className="h-14 w-20 rounded-xl bg-slate-200/80 dark:bg-white/10" />

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-slate-200/80 dark:bg-white/10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-slate-200/80 dark:bg-white/10" />
                  <div className="h-3 w-24 rounded bg-slate-200/60 dark:bg-white/10" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="h-3 w-14 rounded bg-slate-200/60 dark:bg-white/10" />
                <div className="h-4 w-36 rounded bg-slate-200/75 dark:bg-white/10" />
              </div>

              <div className="space-y-1.5">
                <div className="h-3 w-16 rounded bg-slate-200/60 dark:bg-white/10" />
                <div className="h-4 w-28 rounded bg-slate-200/75 dark:bg-white/10" />
              </div>
            </div>

            {/* Right column shimmer */}
            <div className="py-10 md:pl-10 flex flex-col gap-7">
              <div className="flex items-start justify-between gap-4">
                <div className="h-8 w-64 rounded-lg bg-slate-200/80 dark:bg-white/10" />
                <div className="flex items-center gap-2 shrink-0">
                  <div className="h-8 w-16 rounded-xl bg-slate-200/75 dark:bg-white/10" />
                  <div className="h-8 w-20 rounded-xl bg-slate-200/75 dark:bg-white/10" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="h-4 w-full rounded bg-slate-200/70 dark:bg-white/10" />
                <div className="h-4 w-11/12 rounded bg-slate-200/70 dark:bg-white/10" />
                <div className="h-4 w-5/6 rounded bg-slate-200/65 dark:bg-white/10" />
                <div className="h-4 w-3/4 rounded bg-slate-200/60 dark:bg-white/10" />
              </div>

              <div className="space-y-3 pt-2 border-t-2 border-slate-300 dark:border-white/20">
                <div className="h-3 w-14 rounded bg-slate-200/60 dark:bg-white/10" />
                <div className="flex flex-wrap gap-2">
                  <div className="h-7 w-20 rounded-xl bg-slate-200/70 dark:bg-white/10" />
                  <div className="h-7 w-24 rounded-xl bg-slate-200/70 dark:bg-white/10" />
                  <div className="h-7 w-28 rounded-xl bg-slate-200/70 dark:bg-white/10" />
                  <div className="h-7 w-20 rounded-xl bg-slate-200/70 dark:bg-white/10" />
                  <div className="h-7 w-24 rounded-xl bg-slate-200/70 dark:bg-white/10" />
                  <div className="h-7 w-16 rounded-xl bg-slate-200/70 dark:bg-white/10" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
