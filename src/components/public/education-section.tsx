import { getEducation } from "@/actions/education";
import { SectionHeading } from "./section-heading";
import { EducationList } from "./education-list";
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

        <div className="mt-12">
          <EducationList educationList={educationList} />
        </div>
      </div>
    </section>
  );
}
