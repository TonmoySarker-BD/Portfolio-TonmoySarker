"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Save,
  Loader2,
  ImageIcon,
  Plus,
  Trash2,
  Mail,
  Phone,
  MapPin,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  getContactSocialConfig,
  updateContactSocialConfig,
} from "@/actions/profile";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import { LucideIconPicker } from "@/components/dashboard/lucide-icon-picker";
import {
  DEFAULT_CONTACT_SOCIAL_CONFIG,
  RenderSocialIcon,
  type ContactSocialConfig,
  type SocialLinkItem,
} from "@/lib/portfolio-config";

export default function ContactSocialDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pickerSocialId, setPickerSocialId] = useState<string | null>(null);

  const [form, setForm] = useState<ContactSocialConfig>(
    DEFAULT_CONTACT_SOCIAL_CONFIG,
  );

  useEffect(() => {
    let mounted = true;
    getContactSocialConfig().then((res) => {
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

  const handleAddSocial = () => {
    const newSocial: SocialLinkItem = {
      id: `soc-${Date.now()}`,
      name: "",
      url: "",
      iconType: "lucide",
      iconName: "Globe",
      customLogoUrl: "",
      iconSize: 18,
    };
    setForm((prev) => ({
      ...prev,
      socials: [...prev.socials, newSocial],
    }));
  };

  const handleUpdateSocial = <K extends keyof SocialLinkItem>(
    id: string,
    field: K,
    val: SocialLinkItem[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      socials: prev.socials.map((s) =>
        s.id === id ? { ...s, [field]: val } : s,
      ),
    }));
  };

  const handleMoveSocial = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= form.socials.length) return;
    setForm((prev) => {
      const next = [...prev.socials];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, socials: next };
    });
  };

  const handleRemoveSocial = (id: string) => {
    setForm((prev) => ({
      ...prev,
      socials: prev.socials.filter((s) => s.id !== id),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await updateContactSocialConfig(form);
      if (res.success) {
        toast.success("Contact & Social settings saved successfully");
      } else {
        toast.error(res.error || "Failed to save Contact & Social settings");
      }
    } catch {
      toast.error("Failed to save Contact & Social settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
        <p className="font-medium tracking-wide">
          Loading Contact &amp; Social settings...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-8 mx-auto">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">
            Contact &amp; Social Links
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure your email, phone, location, and social profiles (Lucide
            icons or custom logos with custom size).
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 shadow-lg shadow-primary/20 disabled:opacity-50 w-fit"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {isSaving ? "Saving..." : "Save All Changes"}
        </button>
      </div>
      
      {/* ── 0. LIVE PREVIEW ── */}
      <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Live Contact &amp; Social Preview
        </h3>

        <div className="flex flex-wrap gap-6 text-sm">
          {form.email && (
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-primary/10 text-primary">
                <Mail size={16} />
              </span>
              <span>{form.email}</span>
            </div>
          )}
          {form.phone && (
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-primary/10 text-primary">
                <Phone size={16} />
              </span>
              <span>{form.phone}</span>
            </div>
          )}
          {form.location && (
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-primary/10 text-primary">
                <MapPin size={16} />
              </span>
              <span>{form.location}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {form.socials.map((social) => (
            <div
              key={social.id}
              title={`${social.name} (${social.url || "No URL"})`}
              className="p-2.5 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 rounded-2xl hover:border-violet-500/50 text-foreground inline-flex items-center gap-2 shadow-xs"
            >
              <RenderSocialIcon social={social} />
              <span className="text-xs font-medium pr-1">
                {social.name || "Social"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* ── 1. CONTACT & LOCATION DETAILS ── */}
        <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-lg font-bold border-b pb-3 text-foreground">
            Contact &amp; Location Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-primary" /> Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="tonmoysarkerbd@gmail.com"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-primary" /> Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+880 1XXX-XXXXXX"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary" /> Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="Bogura, Rajshahi, Bangladesh"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* ── 2. SOCIAL LINKS MANAGER ── */}
        <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Social Profiles
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Choose a Lucide icon or upload a custom logo image. Recommended
                custom logo size:{" "}
                <strong>24×24px – 48×48px (1:1 square SVG/PNG)</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddSocial}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 text-xs font-bold shadow-sm transition-all w-fit"
            >
              <Plus className="w-4 h-4" />
              Add Social Link
            </button>
          </div>

          {form.socials.length === 0 ? (
            <div className="p-10 border border-dashed rounded-2xl text-center text-sm text-muted-foreground">
              No social profiles added yet. Click &quot;Add Social Link&quot; to
              add one.
            </div>
          ) : (
            <div className="space-y-4">
              {form.socials.map((social, idx) => (
                <div
                  key={social.id}
                  className="p-5 rounded-2xl border border-border/60 bg-background/60 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl border border-border bg-card flex items-center justify-center text-foreground shadow-2xs">
                        <RenderSocialIcon social={social} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {social.name || `Social Link #${idx + 1}`}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {social.iconType === "custom"
                            ? `Custom Logo (${social.iconSize}×${social.iconSize}px)`
                            : `Lucide: ${social.iconName} (${social.iconSize}px)`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveSocial(idx, -1)}
                        title="Move up"
                        className="p-1.5 rounded-lg border border-border/60 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === form.socials.length - 1}
                        onClick={() => handleMoveSocial(idx, 1)}
                        title="Move down"
                        className="p-1.5 rounded-lg border border-border/60 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSocial(social.id)}
                        title="Remove social link"
                        className="p-1.5 rounded-lg border border-border/60 text-muted-foreground hover:text-destructive hover:border-destructive/40 ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-12 items-start">
                    {/* Name */}
                    <div className="sm:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Platform Name
                      </label>
                      <input
                        value={social.name}
                        onChange={(e) =>
                          handleUpdateSocial(social.id, "name", e.target.value)
                        }
                        placeholder="e.g. GitHub"
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>

                    {/* URL */}
                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Profile URL
                      </label>
                      <input
                        value={social.url}
                        onChange={(e) =>
                          handleUpdateSocial(social.id, "url", e.target.value)
                        }
                        placeholder="https://github.com/..."
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>

                    {/* Icon Type Switch */}
                    <div className="sm:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Icon Source
                      </label>
                      <div className="grid grid-cols-2 bg-muted p-1 rounded-xl h-11">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSocial(social.id, "iconType", "lucide")
                          }
                          className={`rounded-lg text-xs font-semibold transition-all ${
                            social.iconType === "lucide"
                              ? "bg-background text-foreground shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Lucide Icon
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSocial(social.id, "iconType", "custom")
                          }
                          className={`rounded-lg text-xs font-semibold transition-all ${
                            social.iconType === "custom"
                              ? "bg-background text-foreground shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Custom Logo
                        </button>
                      </div>
                    </div>

                    {/* Icon Size (px) */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Size (px)
                      </label>
                      <input
                        type="number"
                        min={12}
                        max={48}
                        value={social.iconSize}
                        onChange={(e) =>
                          handleUpdateSocial(
                            social.id,
                            "iconSize",
                            Number(e.target.value) || 18,
                          )
                        }
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>

                    {/* Icon Picker OR Custom Logo URL Input */}
                    <div className="sm:col-span-12 pt-1">
                      {social.iconType === "lucide" ? (
                        <div className="max-w-xs space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground">
                            Select Lucide React Icon
                          </label>
                          <LucideIconPicker
                            value={social.iconName}
                            onChange={(iconName) =>
                              handleUpdateSocial(
                                social.id,
                                "iconName",
                                iconName,
                              )
                            }
                          />
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground">
                            Custom Logo Picture URL{" "}
                            <span className="font-normal text-primary">
                              (Recommended: {social.iconSize}×{social.iconSize}
                              px or 32×32px 1:1 square SVG/PNG)
                            </span>
                          </label>
                          <div className="flex gap-2 max-w-xl">
                            <input
                              value={social.customLogoUrl}
                              onChange={(e) =>
                                handleUpdateSocial(
                                  social.id,
                                  "customLogoUrl",
                                  e.target.value,
                                )
                              }
                              placeholder="https://..."
                              className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => setPickerSocialId(social.id)}
                              className="inline-flex items-center justify-center rounded-xl text-sm font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 h-11 px-4 shrink-0"
                            >
                              <ImageIcon className="w-4 h-4 mr-2" />
                              Browse
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>

      {/* Media Picker for Custom Social Logo */}
      <MediaPickerDrawer
        open={Boolean(pickerSocialId)}
        onClose={() => setPickerSocialId(null)}
        onSelect={(url) => {
          if (pickerSocialId) {
            handleUpdateSocial(pickerSocialId, "customLogoUrl", url);
          }
          setPickerSocialId(null);
        }}
        confirmLabel="Use Logo"
      />
    </div>
  );
}
