"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  Save,
  Loader2,
  ImageIcon,
  Edit,
  X,
  Briefcase,
  FolderKanban,
  Zap,
  ExternalLink,
} from "lucide-react";
import { getHeroSectionData, updateHeroConfig } from "@/actions/profile";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import { HeroClient } from "@/components/public/hero-client";
import {
  DEFAULT_HERO_CONFIG,
  type HeroConfig,
  type HeroDynamicStats,
} from "@/lib/portfolio-config";
import type { SkillGroup } from "@/types";

export default function HeroProfilePage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const [form, setForm] = useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [stats, setStats] = useState<HeroDynamicStats>({
    experienceYears: "0+",
    projectsCount: "0+",
    techCount: "0+",
    rawExperienceMonths: 0,
    rawProjectsCount: 0,
    rawTechCount: 0,
  });
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>([]);
  const [location, setLocation] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getHeroSectionData().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          setForm(res.data.hero);
          setStats(res.data.stats);
          setSkillGroups(res.data.skillGroups);
          setLocation(res.data.location);
        }
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) {
      toast.error("First name is required");
      return;
    }
    setIsSaving(true);
    try {
      const res = await updateHeroConfig(form);
      if (res.success) {
        toast.success("Hero section updated successfully");
        setIsEditing(false);
      } else {
        toast.error(res.error || "Failed to update hero section");
      }
    } catch {
      toast.error("Failed to update hero section");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
        <p className="font-medium tracking-wide">Loading Hero Profile...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-8 mx-auto">
      {!isEditing ? (
        <div className="flex justify-end"> 

        <button
          onClick={() => setIsEditing(true)}
          className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-lg shadow-primary/20 hover:-translate-y-0.5 w-fit"
        >
          <Edit className="w-4 h-4 mr-2" />
          Edit Hero Content
        </button>
        </div>
      ) : (
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            disabled={isSaving}
            className="inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-colors bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 px-4"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {isSaving ? "Saving..." : "Save Hero"}
          </button>
        </div>
      )}

      {/* ── EDIT FORM (WHEN OPEN) ── */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-lg font-bold text-foreground">
              Editable Hero Fields
            </h3>
            <span className="text-xs text-muted-foreground">
              Changes preview live below
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                First Name
              </label>
              <input
                value={form.firstName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, firstName: e.target.value }))
                }
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="e.g. Tonmoy"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Last Name
              </label>
              <input
                value={form.lastName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lastName: e.target.value }))
                }
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="e.g. Sarker"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-semibold text-foreground">
                Professional Title
              </label>
              <input
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="e.g. Full-Stack Software Programmer"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-semibold text-foreground">
                Hero Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                className="flex min-h-28 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-y"
                placeholder="Write your hero introduction..."
              />
            </div>

            <div className="space-y-3 sm:col-span-2 pt-1">
              <label className="text-sm font-semibold text-foreground">
                Hero Image
              </label>
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="relative w-24 h-24 rounded-full border-2 border-border overflow-hidden bg-muted flex items-center justify-center shrink-0 shadow-sm">
                  {form.heroImage ? (
                    <Image
                      src={form.heroImage}
                      alt="Hero"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <ImageIcon className="w-7 h-7 text-muted-foreground/40" />
                  )}
                </div>
                <div className="space-y-2.5 flex-1 w-full">
                  <div className="flex gap-2 w-full">
                    <input
                      value={form.heroImage}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, heroImage: e.target.value }))
                      }
                      placeholder="https://..."
                      className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setIsMediaPickerOpen(true)}
                      className="inline-flex items-center justify-center rounded-xl text-sm font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 h-11 px-5 whitespace-nowrap shadow-sm transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Browse
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Displayed in the center of the dynamic skill category orbit
                    rings. Recommended: 512×512px (1:1).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ── LIVE HERO DESIGN PREVIEW (EXACT SAME DESIGN AS PUBLIC HERO) ── */}
      <div className="space-y-3">
        <HeroClient
          isDashboardPreview
          firstName={form.firstName}
          lastName={form.lastName}
          title={form.title}
          bio={form.description}
          location={location}
          avatarUrl={form.heroImage || null}
          skillGroups={skillGroups}
          stats={{
            experienceYears: stats.experienceYears,
            projectsCount: stats.projectsCount,
            techCount: stats.techCount,
          }}
        />
      </div>

      {/* Media Picker for Hero Image */}
      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          setForm((p) => ({ ...p, heroImage: url }));
          setIsMediaPickerOpen(false);
        }}
        confirmLabel="Set as Hero Image"
      />
    </div>
  );
}
