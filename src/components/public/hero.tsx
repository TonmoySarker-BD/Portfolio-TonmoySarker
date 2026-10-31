import { getHeroSectionData } from "@/actions/profile";
import { HeroClient } from "./hero-client";
import { DEFAULT_HERO_CONFIG } from "@/lib/portfolio-config";

export async function Hero() {
  const result = await getHeroSectionData();
  const data = result.success ? result.data : null;

  const hero = data?.hero || DEFAULT_HERO_CONFIG;

  return (
    <HeroClient
      firstName={hero.firstName}
      lastName={hero.lastName}
      title={hero.title}
      bio={hero.description}
      location={data?.location ?? null}
      avatarUrl={hero.heroImage || null}
      skillGroups={data?.skillGroups || []}
      stats={
        data?.stats || {
          experienceYears: "2+",
          projectsCount: "15+",
          techCount: "10+",
        }
      }
    />
  );
}
