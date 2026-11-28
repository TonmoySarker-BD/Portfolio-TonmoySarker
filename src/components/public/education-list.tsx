"use client";

import Image from "next/image";
import {
  GraduationCap,
  Calendar,
  MapPin,
  Building2,
  BookOpen,
  Award,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type { Education } from "@/types";

interface EducationListProps {
  educationList: Education[];
  onEdit?: (edu: Education, index: number) => void;
  onDelete?: (id: string) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
}

export function EducationList({
  educationList,
  onEdit,
  onDelete,
  onMove,
}: EducationListProps) {
  const isDashboard = Boolean(onEdit || onDelete || onMove);

  return (
    <div className="mx-auto grid gap-8">
      {educationList.map((edu, index) => {
        const coursework = Array.isArray(edu.coursework)
          ? edu.coursework.filter(Boolean)
          : [];
        const serialNum = String(edu.sortOrder ?? index + 1).padStart(2, "0");

        return (
          <div
            key={edu.id}
            className={isDashboard ? "relative pt-4" : "relative"}
          >
            {isDashboard && (
              <div className="absolute top-0 right-5 z-10 flex items-center gap-1.5 px-2 py-1 rounded-2xl bg-white dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 shadow-sm">
                <span className="px-2 py-0.5 rounded-xl bg-primary/10 text-primary font-mono text-xs font-bold">
                  #{serialNum}
                </span>

                {onMove && (
                  <div className="inline-flex items-center rounded-xl border border-border/70 bg-background/80 p-0.5">
                    <button
                      type="button"
                      onClick={() => onMove(index, -1)}
                      disabled={index === 0}
                      className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMove(index, 1)}
                      disabled={index === educationList.length - 1}
                      className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(edu, index)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                    title="Edit Education"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                )}

                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(edu.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    title="Delete Education"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                )}
              </div>
            )}

            <div className="relative group bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                {/* Left Column: Icon & Details */}
                <div className="flex items-start gap-4 sm:gap-5">
                  {/* Institution Logo / Academic Avatar */}
                  {edu.logoUrl ? (
                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-border shrink-0 bg-background">
                      <Image
                        src={edu.logoUrl}
                        alt={edu.institution}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-300">
                      <GraduationCap className="w-7 h-7" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {edu.degree}
                        {edu.field && (
                          <span className="text-primary font-semibold">
                            {" "}
                            in {edu.field}
                          </span>
                        )}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <div className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <Building2 size={14} className="text-primary" />
                        <span>{edu.institution}</span>
                      </div>
                      {edu.location && (
                        <>
                          <span className="text-muted-foreground/40">•</span>
                          <div className="inline-flex items-center gap-1 text-muted-foreground text-xs">
                            <MapPin size={12} className="text-primary/70" />
                            <span>{edu.location}</span>
                          </div>
                        </>
                      )}
                      {edu.programType && (
                        <>
                          <span className="text-muted-foreground/40">•</span>
                          <div className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium text-xs">
                            <Award size={13} />
                            <span>{edu.programType}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Graduation Timeline Pill */}
                {(edu.startDate || edu.endDate) && (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-muted/60 text-muted-foreground border border-border/50 shrink-0 self-start">
                    <Calendar size={13} className="text-primary" />
                    <span>
                      {edu.startDate} – {edu.endDate || "Present"}
                    </span>
                  </div>
                )}
              </div>

              {/* Description */}
              {edu.description && (
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mt-6 pt-5 border-t border-border/50 whitespace-pre-line">
                  {edu.description}
                </p>
              )}

              {/* Core Coursework & Subjects */}
              {coursework.length > 0 && (
                <div className="mt-6 pt-5 border-t border-border/50 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <BookOpen size={13} className="text-primary" />
                    <span>Key Coursework &amp; Engineering Disciplines</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {coursework.map((course) => (
                      <span
                        key={course}
                        className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100/80 dark:bg-[#0a0d18] text-secondary-foreground border border-slate-200/80 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 transition-colors"
                      >
                        {course}
                      </span>
                    ))}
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

export function EducationListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="mx-auto grid gap-8">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="relative pt-4">
          <div className="absolute top-0 right-5 z-10 flex items-center gap-1.5 px-2 py-1 rounded-2xl bg-white dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 shadow-sm animate-pulse">
            <div className="h-5 w-9 rounded-xl bg-slate-200/80 dark:bg-white/10" />
            <div className="h-5 w-11 rounded-xl bg-slate-200/70 dark:bg-white/10" />
            <div className="h-5 w-12 rounded-xl bg-slate-200/70 dark:bg-white/10" />
            <div className="h-5 w-14 rounded-xl bg-slate-200/70 dark:bg-white/10" />
          </div>

          <div className="bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl p-6 sm:p-8 animate-pulse">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-start gap-4 sm:gap-5 flex-1">
                <div className="w-14 h-14 rounded-2xl bg-slate-200/80 dark:bg-white/10 shrink-0" />
                <div className="space-y-2.5 flex-1 max-w-xl">
                  <div className="h-7 w-3/4 rounded-lg bg-slate-200/80 dark:bg-white/10" />
                  <div className="flex flex-wrap gap-2.5">
                    <div className="h-4 w-36 rounded-md bg-slate-200/70 dark:bg-white/10" />
                    <div className="h-4 w-28 rounded-md bg-slate-200/60 dark:bg-white/10" />
                    <div className="h-4 w-32 rounded-md bg-slate-200/60 dark:bg-white/10" />
                  </div>
                </div>
              </div>

              <div className="h-7 w-40 rounded-full bg-slate-200/80 dark:bg-white/10 shrink-0" />
            </div>

            <div className="mt-6 pt-5 border-t border-border/50 space-y-2">
              <div className="h-4 w-full rounded bg-slate-200/70 dark:bg-white/10" />
              <div className="h-4 w-11/12 rounded bg-slate-200/70 dark:bg-white/10" />
              <div className="h-4 w-3/4 rounded bg-slate-200/60 dark:bg-white/10" />
            </div>

            <div className="mt-6 pt-5 border-t border-border/50 space-y-3">
              <div className="h-3.5 w-60 rounded bg-slate-200/70 dark:bg-white/10" />
              <div className="flex flex-wrap gap-2">
                <div className="h-7 w-36 rounded-lg bg-slate-200/70 dark:bg-white/10" />
                <div className="h-7 w-44 rounded-lg bg-slate-200/70 dark:bg-white/10" />
                <div className="h-7 w-32 rounded-lg bg-slate-200/70 dark:bg-white/10" />
                <div className="h-7 w-28 rounded-lg bg-slate-200/70 dark:bg-white/10" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
