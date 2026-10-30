"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  Download, ArrowUpRight, 
  User, Cpu, Briefcase, Award, GraduationCap, Image as ImageIcon, Mail 
} from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { name: "About",      href: "/#about",      icon: User },
  { name: "Skills",     href: "/#skills",     icon: Cpu },
  { name: "Projects",   href: "/#projects",   icon: Briefcase },
  { name: "Experience", href: "/#experience", icon: Award },
  { name: "Education",  href: "/#education",  icon: GraduationCap },
  { name: "Photos",     href: "/#photos",     icon: ImageIcon },
  { name: "Contact",    href: "/#contact",    icon: Mail },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState("");
  const isHome = pathname === "/";

  /* ── Section active via IntersectionObserver (homepage only) ── */
  useEffect(() => {
    if (!isHome) return; // isActive() already ignores activeHash off the homepage
    const ids = navLinks.map((l) => l.href.replace("/#", ""));
    const obs: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const o = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) setActiveHash(`#${id}`); },
        { rootMargin: "-20% 0px -40% 0px" } 
      );
      o.observe(el);
      obs.push(o);
    });
    return () => obs.forEach((o) => o.disconnect());
  }, [isHome, pathname]);

  /* ── Active link detection ── */
  const isActive = useCallback((href: string) => {
    if (href.startsWith("/#")) return isHome && activeHash === href.slice(1);
    return pathname === href || pathname.startsWith(href + "/");
  }, [isHome, activeHash, pathname]);

  return (
    <>
      {/* ════════════ TOP NAVBAR (ISLAND - DESKTOP ONLY) ════════════ */}
      <nav className="hidden lg:block fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl">
        <div 
          className="rounded-full p-2 flex items-center justify-between bg-white/95 border border-slate-200/90 hover:border-violet-500/40 shadow-[0_8px_32px_rgba(15,23,42,0.06),0_2px_8px_rgba(15,23,42,0.03)] dark:bg-[#0b0e18]/95 dark:border-white/15 dark:hover:border-violet-400/50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-colors duration-300"
        >
          {/* ── Brand / Logo (Left) ── */}
          <Link href="/" className="flex items-center gap-3 pl-1 pr-4 py-1 rounded-full hover:bg-black/3 dark:hover:bg-white/5 transition-colors group">
            <div className="relative size-10 rounded-full overflow-hidden group-hover:scale-105 transition-transform duration-300">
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
                    className="relative px-4 py-2 text-[13px] font-semibold tracking-wide transition-colors z-10"
                  >
                    {/* The sliding background pill */}
                    {active && (
                      <motion.div
                        layoutId="desktopActiveNavIndicator"
                        className="absolute inset-0 bg-foreground rounded-full -z-10"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className={`relative z-10 transition-colors duration-200 ${active ? "text-background" : "text-muted-foreground hover:text-foreground"}`}>
                      {link.name}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Divider */}
            <span className="w-px h-5 bg-border/80 dark:bg-white/15 mx-3" aria-hidden />

            {/* Theme Switcher */}
            <div className="mr-2.5">
              <ThemeToggle direction="down" />
            </div>

            {/* CTA Button */}
            <Link
              href="/resume"
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 text-[13px] font-bold tracking-wide"
            >
              Resume
              <ArrowUpRight size={14} className="opacity-70" />
            </Link>
          </div>

          {/* ── Mobile Top Right: Resume CTA only (Hamburger removed) ── */}
          <div className="lg:hidden pr-1 flex items-center gap-2">
            <ThemeToggle direction="down" />
            <Link
              href="/resume"
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all text-xs font-bold"
            >
              Resume
              <Download size={13} />
            </Link>
          </div>

        </div>
      </nav>

      {/* ════════════ MOBILE TOP-RIGHT THEME TOGGLE ════════════ */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <ThemeToggle direction="down" />
      </div>

      {/* ════════════ BOTTOM ICON NAV (MOBILE ONLY) ════════════ */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-100">
        <nav 
          className="rounded-full p-2 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 bg-white/95 border border-slate-200/90 shadow-[0_-8px_32px_rgba(15,23,42,0.06),0_-2px_8px_rgba(15,23,42,0.03)] dark:bg-[#0b0e18]/95 dark:border-white/15 dark:shadow-[0_-8px_32px_rgba(0,0,0,0.5)] transition-colors duration-300"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;
            
            return (
              <Link
                key={link.name}
                href={link.href}
                aria-label={link.name}
                className="relative w-11 h-11 rounded-full shrink-0 z-10 flex items-center justify-center outline-none touch-manipulation"
              >
                {active && (
                  <motion.div
                    layoutId="mobileActiveNavIndicator"
                    className="absolute inset-0 bg-foreground rounded-full -z-10"
                    transition={{ type: "spring", stiffness: 450, damping: 30 }}
                  />
                )}
                <motion.div
                  animate={{ scale: active ? 1.25 : 1 }}
                  transition={{ type: "spring", stiffness: 450, damping: 25 }}
                  className={`relative z-10 flex items-center justify-center transition-colors duration-300 ${
                    active ? "text-background" : "text-muted-foreground"
                  }`}
                >
                  <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
