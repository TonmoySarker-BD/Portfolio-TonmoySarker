import { getExperiences } from "@/actions/experience";
import { getSkills } from "@/actions/skills";
import { SectionHeading } from "./section-heading";
import { ExperienceList } from "./experience-list";
import type { Experience } from "@/types";

export async function ExperienceSection() {
  const [expRes, skillsRes] = await Promise.all([
    getExperiences(),
    getSkills(),
  ]);

  const fallbackExperiences: Experience[] = [
    {
      id: "exp-1",
      company: "Cansoft Technology",
      role: "Software Programmer",
      description:
        "Build and ship production-grade full-stack applications using Next.js 16, React 19, TypeScript, and Node.js.\nDesign relational schemas and optimize PostgreSQL queries for performance at scale using NeonDB.\nImplement secure authentication pipelines, server actions, and RESTful API endpoints consumed by client applications.\nDeliver responsive, accessible UIs with Tailwind CSS and participate in code reviews and CI/CD automation.",
      startDate: "Jan 2024",
      endDate: null,
      isCurrent: true,
      logoUrl: null,
      sortOrder: 2,
      employmentType: "Full-Time",
      companyUrl: "",
      location: "Bogura, Bangladesh",
      workType: "Onsite",
      techStack: [
        "Next.js",
        "React",
        "TypeScript",
        "Node.js",
        "PostgreSQL",
        "NeonDB",
        "Tailwind CSS",
        "REST API",
        "Docker",
        "Git",
      ],
    },
    {
      id: "exp-2",
      company: "Freelance",
      role: "Full Stack Developer",
      description:
        "Engineered 20+ custom web platforms — e-commerce storefronts, SaaS tools, and CMS dashboards — for international clients.\nBuilt RESTful APIs and backend microservices with Node.js, Express.js, MongoDB, and Mongoose.\nConverted Figma mockups into pixel-perfect, mobile-first interfaces with fast load times and strong SEO.\nOwned the full delivery lifecycle: architecture, development, deployment, and client handoff.",
      startDate: "Jan 2022",
      endDate: "Dec 2023",
      isCurrent: false,
      logoUrl: null,
      sortOrder: 1,
      employmentType: "Contract & Remote",
      companyUrl: "",
      location: "Global Clients",
      workType: "Remote",
      techStack: [
        "React",
        "Node.js",
        "Express.js",
        "MongoDB",
        "Mongoose",
        "JavaScript",
        "HTML/CSS",
        "Git",
      ],
    },
  ];

  const experiences =
    expRes.success && expRes.data && expRes.data.length > 0
      ? expRes.data
      : fallbackExperiences;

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
