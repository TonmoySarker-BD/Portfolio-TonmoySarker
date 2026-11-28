import Image from "next/image";
import { getEducation } from "@/actions/education";
import { SectionHeading } from "./section-heading";
import { GraduationCap, Calendar, MapPin, Building2, BookOpen, Award } from "lucide-react";
import type { Education } from "@/types";

export async function EducationSection() {
  const eduRes = await getEducation();

  const fallbackEducation: Partial<Education>[] = [
    {
      id: "edu-1",
      institution: "Bogura Polytechnic Institute",
      degree: "Diploma in Engineering",
      field: "Computer Science & Technology",
      startDate: "2019",
      endDate: "2023",
      location: "Bogura, Bangladesh",
      programType: "4-Year Engineering Diploma",
      description:
        "Completed a 4-year rigorous curriculum in Computer Science & Technology. Developed strong foundations in algorithmic problem solving, relational databases, software design paradigms, and full-stack web development.",
      coursework: [
        "Data Structures & Algorithms",
        "Database Management (DBMS)",
        "Object-Oriented Programming (OOP)",
        "Software Engineering & SDLC",
        "Web Technologies & Architectures",
        "Operating Systems & Linux",
        "Computer Networks",
        "System Analysis & Design",
      ],
    },
  ];

  const educationList =
    eduRes.success && eduRes.data && eduRes.data.length > 0
      ? eduRes.data
      : (fallbackEducation as Education[]);

  return (
    <section id="education" className="py-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Academic"
          title="Education & Qualifications"
          subtitle="Formal engineering education, core computer science training, and academic credentials."
        />

        <div className="mx-auto mt-12 grid gap-8">
          {educationList.map((edu) => {
            const coursework = Array.isArray(edu.coursework)
              ? edu.coursework.filter(Boolean)
              : [];

            return (
              <div
                key={edu.id}
                className="relative group bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 overflow-hidden"
              >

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
                            <span className="text-primary font-semibold"> in {edu.field}</span>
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
                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mt-6 pt-5 border-t border-border/50">
                    {edu.description}
                  </p>
                )}

                {/* Core Coursework & Subjects */}
                {coursework.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-border/50 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <BookOpen size={13} className="text-primary" />
                      <span>Key Coursework & Engineering Disciplines</span>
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
