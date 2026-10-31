"use client";

import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown } from "lucide-react";
import { LUCIDE_ICON_NAMES, DynamicLucideIcon } from "@/lib/portfolio-config";

interface LucideIconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
  className?: string;
}

export function LucideIconPicker({
  value,
  onChange,
  className = "",
}: LucideIconPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const filteredIcons = LUCIDE_ICON_NAMES.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 py-2 text-sm hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-colors"
      >
        <span className="flex items-center gap-2.5 truncate">
          <span className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <DynamicLucideIcon name={value || "Code2"} size={16} />
          </span>
          <span className="font-medium truncate">{value || "Code2"}</span>
        </span>
        <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-72 sm:w-80 rounded-2xl border border-border bg-card p-3 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
          <div className="relative mb-2.5">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Lucide icons..."
              className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-5 gap-1.5 max-h-52 overflow-y-auto p-0.5">
            {filteredIcons.map((iconName) => {
              const isSelected = value === iconName;
              return (
                <button
                  key={iconName}
                  type="button"
                  title={iconName}
                  onClick={() => {
                    onChange(iconName);
                    setOpen(false);
                  }}
                  className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border text-[10px] transition-all ${
                    isSelected
                      ? "border-primary bg-primary/15 text-primary font-bold"
                      : "border-transparent hover:border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <DynamicLucideIcon name={iconName} size={16} />
                  <span className="truncate w-full text-center">{iconName}</span>
                </button>
              );
            })}
            {filteredIcons.length === 0 && (
              <div className="col-span-5 py-6 text-center text-xs text-muted-foreground">
                No icons matching &quot;{query}&quot;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
