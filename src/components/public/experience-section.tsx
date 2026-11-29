import { getExperiences } from "@/actions/experience";
import { getSkills } from "@/actions/skills";
import { SectionHeading } from "./section-heading";
import { ExperienceList } from "./experience-list";

export async function ExperienceSection() {
  const [expRes, skillsRes] = await Promise.all([
    getExperiences(),
    getSkills(),
  ]);

  const experiences =
    expRes.success && expRes.data ? expRes.data : [];

  if (experiences.length === 0) {
    return null;
  }

  const allSkills = skillsRes.success && skillsRes.data ? skillsRes.data : [];

  return (
    <section id="experience" className="py-24">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeading
          eyebrow="Career Journey"
          title="Work Experience"
          subtitle="Building production software and shipping real products."
        />

        <div className="mt-16">
          <ExperienceList experiences={experiences} allSkills={allSkills} />
        </div>
      </div>
    </section>
  );
}
