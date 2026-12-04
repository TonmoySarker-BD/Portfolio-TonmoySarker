import { getAboutConfig } from "@/actions/profile";
import { SectionHeading } from "./section-heading";
import { AboutContent } from "./about-content";
import { DEFAULT_ABOUT_CONFIG } from "@/lib/portfolio-config";

export async function About() {
  const [aboutRes] = await Promise.all([
    getAboutConfig()
  ]);

  const about = aboutRes.success && aboutRes.data ? aboutRes.data : DEFAULT_ABOUT_CONFIG;

  const fullName = [about.firstName, about.lastName].filter(Boolean).join(" ");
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

        <div className="mt-14">
          <AboutContent about={about} />
        </div>
      </div>
    </section>
  );
}
