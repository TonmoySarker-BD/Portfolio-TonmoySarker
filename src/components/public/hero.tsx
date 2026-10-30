import { getProfile } from "@/actions/profile";
import { getSkillsByCategory } from "@/actions/skills";
import { HeroClient } from "./hero-client";

export async function Hero() {
  const [profileResult, skillsResult] = await Promise.all([
    getProfile(),
    getSkillsByCategory(),
  ]);

  const profile = profileResult.success ? profileResult.data : null;
  const skillGroups =
    skillsResult.success && skillsResult.data ? skillsResult.data : [];

  return (
    <HeroClient
      name={profile?.name || "Tonmoy Sarker"}
      title={profile?.title || "Software Programmer at Cansoft Technology"}
      bio={
        profile?.bio ||
        "I build pixel-perfect, engaging, and accessible digital experiences. Experienced in modern web technologies with a focus on scalable architecture and clean design."
      }
      location={profile?.location ?? null}
      avatarUrl={profile?.avatarUrl ?? null}
      skillGroups={skillGroups}
    />
  );
}
