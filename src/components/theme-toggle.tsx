"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, type Theme } from "@/components/theme-provider";

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const emptySubscribe = () => () => {};

export function ThemeToggle({
  direction = "down",
  className = "",
}: {
  direction?: "up" | "down";
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  const ActiveIcon = !mounted
    ? Sun
    : theme === "system"
      ? Monitor
      : resolvedTheme === "dark"
        ? Moon
        : Sun;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle theme"
        aria-expanded={open}
        title={mounted ? `Theme: ${theme} (${resolvedTheme})` : "Toggle theme"}
        className="w-9 h-9 rounded-full flex items-center justify-center border border-slate-200/90 dark:border-white/15 bg-white/95 dark:bg-[#0b0e18] text-muted-foreground hover:text-foreground hover:border-violet-500/50 dark:hover:border-violet-400/50 transition-all cursor-pointer"
      >
        <ActiveIcon size={16} />
      </button>

      {open && (
        <div
          className={`absolute right-0 ${
            direction === "up" ? "bottom-full mb-2.5" : "top-full mt-2.5"
          } w-36 rounded-2xl bg-white/95 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 p-1.5 shadow-xl z-50 animate-scale-in`}
        >
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = mounted && theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setTheme(option.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-primary/15 text-primary dark:bg-violet-500/20 dark:text-violet-300"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/5"
                }`}
              >
                <Icon size={14} />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
