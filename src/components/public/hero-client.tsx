"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Download, Mail, MapPin } from "lucide-react";
import { TechIcon } from "@/components/public/tech-icons";

// Each planet: which ring (1-3), starting angle (degrees), and tech name
const orbitTechs = [
  { name: "React",       ring: 1, angle: 0   },
  { name: "Next.js",     ring: 1, angle: 120 },
  { name: "TypeScript",  ring: 1, angle: 240 },
  { name: "Node.js",     ring: 2, angle: 30  },
  { name: "PostgreSQL",  ring: 2, angle: 110 },
  { name: "Tailwind",    ring: 2, angle: 200 },
  { name: "Docker",      ring: 2, angle: 300 },
  { name: "MongoDB",     ring: 3, angle: 60  },
  { name: "GitHub",      ring: 3, angle: 150 },
  { name: "Vercel",      ring: 3, angle: 240 },
  { name: "Drizzle ORM", ring: 3, angle: 330 },
];

// Ring definitions — radius in px from avatar centre, duration in seconds
const rings = [
  { radius: 150, duration: 16, dir:  1 },
  { radius: 200, duration: 26, dir: -1 },
  { radius: 250, duration: 38, dir:  1 },
];

// Orbit container must fit the largest ring + planet half-size (36/2 = 18px)
const ORBIT_SIZE = (rings[rings.length - 1].radius + 26) * 2; // ≈572px

interface HeroClientProps {
  name: string;
  title: string;
  bio: string;
  location: string | null;
  avatarUrl: string | null;
}

export function HeroClient({ name, title, bio, location, avatarUrl }: HeroClientProps) {
  const nameParts = name.split(" ");

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">

      {/* ── Dot-grid background ── */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `radial-gradient(circle, hsl(var(--foreground)/0.08) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute inset-0 z-0 bg-linear-to-b from-background/70 via-transparent to-background pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-linear-to-r from-background via-background/10 to-background/60 pointer-events-none" />

      {/* ── Glow blobs ── */}
      <div className="absolute top-1/3 left-1/3 w-125 h-125 bg-primary/10 rounded-full blur-[140px] z-0 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/8 rounded-full blur-[100px] z-0 pointer-events-none" />

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 md:px-8 relative z-10 py-12">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-8 lg:gap-4">

          {/* ──────── LEFT TEXT (60%) ──────── */}
          <div className="w-full lg:w-[60%] flex flex-col gap-7">

            {/* Eyebrow badge */}
            {/* <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold w-fit">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Available for opportunities
            </div> */}

            {/* Name + title */}
            <div className="space-y-3">
              <p className="text-sm font-mono text-muted-foreground tracking-[0.2em] uppercase">
                Hi, I&apos;m
              </p>
              <h1 className="font-black tracking-tighter leading-[0.9] text-foreground">
                <span className="block text-6xl sm:text-7xl md:text-8xl">
                  {nameParts[0]}
                </span>
                <span className="block text-6xl sm:text-7xl md:text-8xl text-primary">
                  {nameParts.slice(1).join(" ")}
                </span>
              </h1>
              <div className="flex items-center gap-3 pt-1">
                <div className="h-0.5 w-8 bg-primary rounded-full" />
                <p className="text-lg sm:text-xl text-muted-foreground font-medium">
                  {title}
                </p>
              </div>
            </div>

            {/* Bio */}
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              {bio}
            </p>

            {/* Location */}
            {location && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin size={14} className="text-primary shrink-0" />
                {location}
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/resume"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5"
              >
                <Download size={15} />
                Download Resume
              </Link>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm hover:bg-accent text-foreground hover:text-primary transition-all hover:-translate-y-0.5"
              >
                <Mail size={15} />
                Contact Me
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-6 pt-2 border-t border-border/40">
              {[
                { value: "2+", label: "Years Experience" },
                { value: "15+", label: "Projects Built" },
                { value: "10+", label: "Technologies" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-black text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ──────── RIGHT ORBIT (40%) ──────── */}
          <div className="w-full lg:w-[40%] flex items-center justify-center mt-10 lg:mt-0 xl:scale-110 2xl:scale-125 transition-transform duration-500 origin-center">
            {/* Outer container — exact size to hold all rings */}
            <div
              className="relative shrink-0 flex items-center justify-center"
              style={{ width: ORBIT_SIZE, height: ORBIT_SIZE, maxWidth: "100%", maxHeight: "100vw" }}
            >
              {/* ── Ring trace circles ── */}
              {rings.map((ring, i) => (
                <div
                  key={i}
                  className="absolute rounded-full border border-primary/15"
                  style={{
                    width:  ring.radius * 2,
                    height: ring.radius * 2,
                    top:    "50%",
                    left:   "50%",
                    transform: "translate(-50%, -50%)",
                  }}
                />
              ))}

              {/* ── Orbiting planets — zero-size pivot approach ── */}
              {orbitTechs.map((tech) => {
                const ring   = rings[tech.ring - 1];
                const delay  = -((tech.angle / 360) * ring.duration);
                const animCW = ring.dir > 0;
                return (
                  <OrbitPlanet
                    key={tech.name}
                    name={tech.name}
                    radius={ring.radius}
                    duration={ring.duration}
                    clockwise={animCW}
                    delay={delay}
                  />
                );
              })}

              {/* ── Centre avatar (the "sun") ── */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                {/* Pulse glow */}
                <div className="absolute -inset-4 rounded-full bg-primary/15 blur-2xl animate-pulse" />
                {/* Avatar */}
                <div className="relative w-64 h-64 rounded-full border border-primary/50 shadow-2xl shadow-primary/20 overflow-hidden bg-muted">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={name}
                      fill
                      unoptimized
                      className="object-cover"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl font-black text-primary/20 select-none">
                      {name.charAt(0)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom section fade */}
      <div className="absolute bottom-0 left-0 right-0 h-28 bg-linear-to-t from-background to-transparent z-10 pointer-events-none" />
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   OrbitPlanet — zero-size pivot technique:
   A 0×0 div sits at the orbit center. It rotates, sweeping the
   planet (offset by `radius` along the X axis) around the circle.
   The planet itself counter-rotates so the icon stays upright.
──────────────────────────────────────────────────────────── */
function OrbitPlanet({
  name,
  radius,
  duration,
  clockwise,
  delay,
}: {
  name: string;
  radius: number;
  duration: number;
  clockwise: boolean;
  delay: number;
}) {
  const pivotAnim    = clockwise ? "orbit-cw"      : "orbit-ccw";
  const counterAnim  = clockwise ? "counter-orbit-cw" : "counter-orbit-ccw";

  return (
    /* Zero-size pivot at the orbit centre. z-30 ensures planets render over the z-20 avatar */
    <div
      className="absolute top-1/2 left-1/2 z-30"
      style={{
        width: 0,
        height: 0,
        animation: `${pivotAnim} ${duration}s linear infinite`,
        animationDelay: `${delay}s`,
      }}
    >
      {/* Planet offset to the ring radius, counter-rotated to stay upright */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: radius,
          transform: "translate(-50%, -50%)",
          animation: `${counterAnim} ${duration}s linear infinite`,
          animationDelay: `${delay}s`,
        }}
      >
        <div
          className="w-10 h-10 rounded-xl bg-background/95 border border-border shadow-md flex items-center justify-center hover:scale-110 transition-transform cursor-default"
          title={name}
        >
          <TechIcon name={name} className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
