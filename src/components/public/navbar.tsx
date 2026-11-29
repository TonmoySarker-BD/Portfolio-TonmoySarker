"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  User,
  Cpu,
  Briefcase,
  Award,
  Mail,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { name: "About",      href: "/#about",      icon: User },
  { name: "Skills",     href: "/#skills",     icon: Cpu },
  { name: "Projects",   href: "/#projects",   icon: Briefcase },
  { name: "Experience", href: "/#experience", icon: Award },
  { name: "Contact",    href: "/#contact",    icon: Mail },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState("");
  const isHome = pathname === "/";

  /* ── Section active detection on scroll (homepage only) ── */
  useEffect(() => {
    if (!isHome) return;

    const sectionIds = navLinks.map((l) => l.href.replace("/#", ""));

    const handleScroll = () => {
      if (window.scrollY < 300) {
        setActiveHash("");
        return;
      }

      const triggerPoint = window.scrollY + window.innerHeight * 0.35;
      let current = "";

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= triggerPoint) {
          current = `#${id}`;
        }
      }

      setActiveHash(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome, pathname]);

  /* ── Active link detection ── */
  const isActive = useCallback(
    (href: string) => {
      if (href.startsWith("/#")) return isHome && activeHash === href.slice(1);
      return pathname === href || pathname.startsWith(href + "/");
    },
    [isHome, activeHash, pathname]
  );

  return (
    <>
      {/* ════════════ TOP NAVBAR (ISLAND - DESKTOP ONLY) ════════════ */}
      <nav className="hidden lg:block fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-4xl">
        <div className="rounded-full p-2 flex items-center justify-between bg-white/95 border border-slate-200/90 hover:border-violet-500/40 shadow-[0_8px_32px_rgba(15,23,42,0.06),0_2px_8px_rgba(15,23,42,0.03)] dark:bg-[#0b0e18]/95 dark:border-white/15 dark:hover:border-violet-400/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-colors duration-200">
          {/* ── Brand / Logo (Left) ── */}
          <Link
            href="/"
            className="flex items-center gap-3 pl-1 pr-4 py-1 rounded-full hover:bg-black/3 dark:hover:bg-white/5 transition-colors duration-200 group"
          >
            <div className="relative size-10 rounded-full overflow-hidden">
              <Image
                src="/TonmoySarkerlogo.png"
                alt="Tonmoy Sarker"
                fill
                className="object-cover"
                priority
                unoptimized
              />
            </div>
            <div className="flex flex-col leading-none gap-0.5">
              <span className="text-[14px] font-extrabold text-foreground tracking-tight">
                Tonmoy<span className="text-primary">.</span>
              </span>
            </div>
          </Link>

          {/* ── Desktop Links + Theme Toggle + Resume CTA (Right Aligned) ── */}
          <div className="hidden lg:flex items-center ml-auto pr-1">
            {/* Nav Links */}
            <div className="flex items-center gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-4 py-2 rounded-full text-[13px] font-semibold tracking-wide transition-all duration-200 ease-out ${
                      active
                        ? "bg-foreground text-background shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-slate-100/80 dark:hover:bg-white/5"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Divider */}
            <span
              className="w-px h-5 bg-border/80 dark:bg-white/15 mx-3"
              aria-hidden
            />

            {/* Theme Switcher */}
            <div className="mr-2.5">
              <ThemeToggle direction="down" />
            </div>

            {/* CTA Button */}
            <a
              href="/resume?view=1"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-200 text-[13px] font-bold tracking-wide"
            >
              Resume
              <ArrowUpRight size={14} className="opacity-70" />
            </a>
          </div>
        </div>
      </nav>

      {/* ════════════ BOTTOM ICON NAV (MOBILE ONLY) ════════════ */}
      <div className="lg:hidden fixed inset-x-0 bottom-4 z-60 flex justify-center px-4 pointer-events-none">
        <nav className="w-full max-w-sm pointer-events-auto rounded-full p-1.5 flex items-center justify-between gap-1 bg-white/95 border border-slate-200/90 shadow-[0_-8px_32px_rgba(15,23,42,0.06),0_-2px_8px_rgba(15,23,42,0.03)] dark:bg-[#0b0e18]/95 dark:border-white/15 dark:shadow-[0_-8px_32px_rgba(0,0,0,0.5)] transition-colors duration-200">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                href={link.href}
                aria-label={link.name}
                className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center outline-none touch-manipulation transition-all duration-200 ease-out ${
                  active
                    ? "bg-foreground text-background shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-slate-100/80 dark:hover:bg-white/5"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.4 : 2} />
              </Link>
            );
          })}

          <span
            className="w-px h-5 bg-border/80 dark:bg-white/15 mx-0.5 shrink-0"
            aria-hidden
          />

          <div className="shrink-0">
            <ThemeToggle direction="up" />
          </div>
        </nav>
      </div>
    </>
  );
}
