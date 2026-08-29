import { getExperiences } from "@/actions/experience";
import { SectionHeading } from "./section-heading";
import Image from "next/image";
import type { Experience } from "@/types";

export async function Timeline() {
  const res = await getExperiences();
  const experiences = res.success ? res.data : [];
  
  if (!experiences || experiences.length === 0) {
    return null;
  }

  return (
    <section id="experience" className="py-20 bg-muted/30">
      <div className="container px-4 md:px-6">
        <SectionHeading title="Experience" subtitle="My professional journey" />
        
        <div className="mt-16 max-w-4xl mx-auto relative">
          {/* Vertical line connecting entries */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-border transform md:-translate-x-1/2" />
          
          <div className="space-y-12">
            {experiences.map((exp: Experience, index: number) => {
              const isEven = index % 2 === 0;
              
              return (
                <div key={exp.id} className={`relative flex flex-col md:flex-row items-start ${isEven ? 'md:flex-row-reverse' : ''}`}>
                  
                  {/* Timeline dot/logo */}
                  <div className="absolute left-4 md:left-1/2 w-10 h-10 rounded-full border-4 border-background bg-primary transform -translate-x-1/2 flex items-center justify-center overflow-hidden z-10 shadow-sm mt-1">
                    {exp.logoUrl ? (
                      <Image src={exp.logoUrl as string} alt={exp.company} fill className="object-cover" />
                    ) : (
                      <div className="w-2.5 h-2.5 bg-primary-foreground rounded-full" />
                    )}
                  </div>
                  
                  {/* Empty space for alternating layout on desktop */}
                  <div className="hidden md:block md:w-1/2 px-8" />
                  
                  {/* Content Card */}
                  <div className="w-full pl-12 md:pl-0 md:w-1/2 md:px-8">
                    <div className="bg-card border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                        <h4 className="text-xl font-bold">{exp.role}</h4>
                        <span className="text-sm font-medium text-primary bg-primary/10 px-2.5 py-0.5 rounded-full w-fit mt-2 sm:mt-0">
                          {exp.startDate} - {exp.isCurrent ? "Present" : exp.endDate}
                        </span>
                      </div>
                      <h5 className="text-lg text-muted-foreground font-medium mb-4">{exp.company}</h5>
                      <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                        {exp.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
