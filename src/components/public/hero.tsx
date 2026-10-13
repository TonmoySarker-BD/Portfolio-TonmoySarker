import { getProfile } from "@/actions/profile";
import { HeroClient } from "./hero-client";

export async function Hero() {
  const result = await getProfile();
  const profile = result.success ? result.data : null;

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
    />
  );
}
