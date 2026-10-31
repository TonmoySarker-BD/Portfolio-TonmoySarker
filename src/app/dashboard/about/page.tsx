"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Save,
  Loader2,
  ImageIcon,
  Plus,
  Trash2,
  MapPin,
  Edit,
  X,
} from "lucide-react";
import { getAboutConfig, updateAboutConfig } from "@/actions/profile";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import { LucideIconPicker } from "@/components/dashboard/lucide-icon-picker";
import {
  DEFAULT_ABOUT_CONFIG,
  DynamicLucideIcon,
  type AboutConfig,
  type AboutHighlightCard,
} from "@/lib/portfolio-config";

export default function AboutDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const [form, setForm] = useState<AboutConfig>(DEFAULT_ABOUT_CONFIG);

  useEffect(() => {
    let mounted = true;
    getAboutConfig().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          setForm(res.data);
        }
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddHighlight = () => {
    const newCard: AboutHighlightCard = {
      id: `hl-${Date.now()}`,
      icon: "Sparkles",
      key: "Highlight",
      value: "Value",
    };
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, newCard],
    }));
  };

  const handleUpdateHighlight = (
    id: string,
    field: keyof AboutHighlightCard,
    val: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h) =>
        h.id === id ? { ...h, [field]: val } : h,
      ),
    }));
  };

  const handleRemoveHighlight = (id: string) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((h) => h.id !== id),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) {
      toast.error("First name is required");
      return;
    }
    setIsSaving(true);
    try {
      const res = await updateAboutConfig(form);
      if (res.success) {
        toast.success("About Me section updated successfully");
        setIsEditing(false);
      } else {
        toast.error(res.error || "Failed to update About Me section");
      }
    } catch {
      toast.error("Failed to update About Me section");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
        <p className="font-medium tracking-wide">
          Loading About Me settings...
        </p>
      </div>
    );
  }

  const fullName =
    [form.firstName, form.lastName].filter(Boolean).join(" ") ||
    "Tonmoy Sarker";
  const initials = (
    (form.firstName?.[0] || "T") + (form.lastName?.[0] || "S")
  ).toUpperCase();

  return (
    <div className="p-4 space-y-8 mx-auto">
      {/* ── HEADER ── */}
      <div className="flex justify-end">
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-lg shadow-primary/20 hover:-translate-y-0.5 w-fit"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit About Me
          </button>
        ) : (
          <div className="flex items-center gap-3">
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
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {/* ── EDIT FORM ── */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="space-y-6 animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Main About Fields */}
          <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold border-b pb-3 text-foreground">
              About Me Details
            </h3>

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
                  placeholder="Tonmoy"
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
                  placeholder="Sarker"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">
                  Professional Title
                </label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  placeholder="Software Programmer at Cansoft Technology"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">
                  Location
                </label>
                <input
                  value={form.location}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  placeholder="Bogura, Rajshahi, Bangladesh"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-foreground">
                  About Description
                </label>
                <textarea
                  rows={5}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="flex min-h-32 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-y"
                  placeholder="Write your biography..."
                />
              </div>

              <div className="space-y-3 sm:col-span-2 pt-1">
                <label className="text-sm font-semibold text-foreground">
                  About Image
                </label>
                <div className="flex flex-col sm:flex-row items-start gap-5">
                  <div className="relative w-24 h-24 rounded-2xl border border-border overflow-hidden bg-muted flex items-center justify-center shrink-0 shadow-sm">
                    {form.aboutImage ? (
                      <Image
                        src={form.aboutImage}
                        alt="About"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <ImageIcon className="w-7 h-7 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="space-y-2 flex-1 w-full">
                    <div className="flex gap-2 w-full">
                      <input
                        value={form.aboutImage}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, aboutImage: e.target.value }))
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
                      Square portrait image displayed on the left side of the
                      About Me section. Recommended: 600×600px (1:1).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Highlight Cards Editor */}
          <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  Highlight Cards
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Select a Lucide icon, a Key label (e.g. Stack), and a Value
                  (e.g. Full-Stack).
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddHighlight}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground px-3.5 py-2 text-xs font-bold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Card
              </button>
            </div>

            {form.highlights.length === 0 ? (
              <div className="p-8 border border-dashed rounded-2xl text-center text-sm text-muted-foreground">
                No highlight cards yet. Click &quot;Add Card&quot; to add one.
              </div>
            ) : (
              <div className="space-y-3">
                {form.highlights.map((card) => (
                  <div
                    key={card.id}
                    className="grid gap-3 sm:grid-cols-12 items-end p-4 rounded-2xl border border-border/60 bg-background/60"
                  >
                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Icon (Lucide Library)
                      </label>
                      <LucideIconPicker
                        value={card.icon}
                        onChange={(iconName) =>
                          handleUpdateHighlight(card.id, "icon", iconName)
                        }
                      />
                    </div>

                    <div className="sm:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Key (Label)
                      </label>
                      <input
                        value={card.key}
                        onChange={(e) =>
                          handleUpdateHighlight(card.id, "key", e.target.value)
                        }
                        placeholder="e.g. Stack"
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Value
                      </label>
                      <input
                        value={card.value}
                        onChange={(e) =>
                          handleUpdateHighlight(
                            card.id,
                            "value",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. Full-Stack"
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(card.id)}
                        title="Remove card"
                        className="h-11 w-11 rounded-xl border border-border/60 flex items-center justify-center text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      )}

      {/* ── LIVE ABOUT ME DESIGN PREVIEW ── */}
      <div className="space-y-3">
       
        <div className="rounded-3xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#06070b] p-6 sm:p-10 shadow-lg">
          <div className="grid md:grid-cols-12 gap-10 items-center">
            {/* Avatar / Visual Card */}
            <div className="md:col-span-5">
              <div className="relative aspect-square max-w-xs mx-auto w-full rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/15 bg-white/90 dark:bg-[#0b0e18] shadow-sm">
                {form.aboutImage ? (
                  <Image
                    src={form.aboutImage}
                    alt={fullName}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary p-8 text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/20 text-primary flex items-center justify-center text-2xl font-bold font-mono mb-3">
                      {initials}
                    </div>
                    <h4 className="font-semibold text-base text-foreground">
                      {fullName}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {form.title}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="md:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-2xl font-bold tracking-tight text-foreground">
                  Hello, I&apos;m {fullName}
                </h3>
                <p className="text-primary font-medium text-base">
                  {form.title}
                </p>
              </div>

              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {form.description}
              </p>

              {form.highlights.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  {form.highlights.map((card) => (
                    <div
                      key={card.id}
                      className="p-3 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl text-center shadow-xs"
                    >
                      <DynamicLucideIcon
                        name={card.icon}
                        size={20}
                        className="mx-auto text-primary mb-1"
                      />
                      <div className="text-xs text-muted-foreground font-medium">
                        {card.key}
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {card.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {form.location && (
                <div className="flex items-center text-muted-foreground gap-2 pt-1 text-sm">
                  <MapPin size={16} className="text-primary shrink-0" />
                  <span>{form.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Media Picker for About Image */}
      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          setForm((p) => ({ ...p, aboutImage: url }));
          setIsMediaPickerOpen(false);
        }}
        confirmLabel="Set as About Image"
      />
    </div>
  );
}
