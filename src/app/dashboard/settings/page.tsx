"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Save,
  Loader2,
  ImageIcon,
  X,
  Globe,
  BarChart2,
  FolderOpen,
} from "lucide-react";
import { getSettings, updateSetting } from "@/actions/settings";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import Image from "next/image";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingFavicon, setIsSavingFavicon] = useState(false);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const { register, handleSubmit, reset, setValue } = useForm();

  useEffect(() => {
    let mounted = true;
    getSettings().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          reset(res.data);
          if (res.data.faviconUrl) setFaviconUrl(res.data.faviconUrl as string);
        } else if (res.error) {
          toast.error(res.error);
        }
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, [reset]);

  const onSubmit = async (data: Record<string, unknown>) => {
    setIsSaving(true);
    try {
      const updates = Object.entries(data).map(([key, val]) =>
        updateSetting(key, String(val ?? ""))
      );
      await Promise.all(updates);
      toast.success("Settings saved successfully.");
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFaviconSelect = async (url: string) => {
    setIsSavingFavicon(true);
    try {
      await updateSetting("faviconUrl", url);
      setFaviconUrl(url);
      setValue("faviconUrl", url);
      toast.success("Favicon saved successfully.");
    } catch {
      toast.error("Failed to save favicon.");
    } finally {
      setIsSavingFavicon(false);
    }
  };

  const clearFavicon = () => {
    setFaviconUrl(null);
    setValue("faviconUrl", "");
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
        Loading settings…
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Site Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your site title, description, favicon, and analytics IDs.
          </p>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-sm disabled:opacity-50 shrink-0"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isSaving ? "Saving…" : "Save Settings"}
        </button>
      </div>

      <form className="space-y-6">
        {/* ── FAVICON ── */}
        <section className="bg-card border border-border/70 rounded-2xl p-6 space-y-5">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <ImageIcon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm font-semibold">Favicon &amp; Site Icon</span>
            </div>
            {faviconUrl && (
              <button
                type="button"
                onClick={clearFavicon}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
              >
                <X size={12} />
                Remove
              </button>
            )}
          </div>

          {/* URL stored in form for onSubmit */}
          <input type="hidden" {...register("faviconUrl")} />

          {/* Main card */}
          <div className="flex gap-4 p-4 rounded-xl bg-muted/30 border border-border/50">

            {/* Preview — browser tab mockup */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              {/* Browser tab simulation */}
              <div className="w-36 bg-background border border-border rounded-t-lg overflow-hidden shadow-sm">
                <div className="flex items-center gap-1.5 px-2 py-1.5 bg-muted/60 border-b border-border">
                  <div className="relative w-3.5 h-3.5 rounded-sm overflow-hidden bg-muted shrink-0">
                    {faviconUrl ? (
                      <Image src={faviconUrl} alt="favicon" fill unoptimized className="object-contain" />
                    ) : (
                      <div className="w-full h-full bg-border/60 rounded-sm" />
                    )}
                  </div>
                  <span className="text-[9px] text-muted-foreground truncate font-medium">
                    Tonmoy Sarker
                  </span>
                </div>
                <div className="h-8 flex items-center justify-center">
                  <span className="text-[9px] text-muted-foreground/50">tonmoysarker.com</span>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">Preview</span>
            </div>

            {/* Right — icon preview + actions */}
            <div className="flex-1 flex flex-col gap-3">
              {/* Large icon preview */}
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-xl border-2 border-dashed border-border bg-background flex items-center justify-center overflow-hidden shrink-0">
                  {faviconUrl ? (
                    <Image src={faviconUrl} alt="Favicon" fill unoptimized className="object-contain p-1.5" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-muted-foreground/30" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {faviconUrl ? "Favicon set" : "No favicon set"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {faviconUrl
                      ? faviconUrl.split('/').pop()
                      : "Using /TonmoySarkerlogo.png as default"}
                  </p>
                </div>
              </div>

              {/* Pick button */}
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex w-fit items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium transition-colors shadow-sm"
              >
                <FolderOpen size={14} />
                {faviconUrl ? "Change from Media Library" : "Choose from Media Library"}
              </button>

              <p className="text-[10px] text-muted-foreground">
                Recommended: PNG or ICO, 32×32 px or 64×64 px
              </p>
            </div>
          </div>
        </section>

        {/* ── GENERAL ── */}
        <section className="bg-card border border-border/70 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Globe className="w-4 h-4 text-primary" />
            <span>General</span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Site Title</label>
            <input
              {...register("siteTitle")}
              placeholder="Tonmoy Sarker | Software Programmer"
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Site Description</label>
            <textarea
              {...register("siteDescription")}
              rows={3}
              placeholder="Full-Stack Software Programmer specializing in Next.js, Node.js, and Cloud…"
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Used as the default meta description for SEO and social sharing.
            </p>
          </div>
        </section>

        {/* ── ANALYTICS & SEO ── */}
        <section className="bg-card border border-border/70 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BarChart2 className="w-4 h-4 text-primary" />
            <span>Analytics &amp; SEO</span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Google Analytics Measurement ID</label>
            <input
              {...register("googleAnalyticsId")}
              placeholder="G-XXXXXXXXXX"
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Google Search Console Verification</label>
            <input
              {...register("googleSearchConsoleId")}
              placeholder="google-site-verification=…"
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
            <p className="text-xs text-muted-foreground">
              Paste the full meta tag content value from Google Search Console.
            </p>
          </div>
        </section>
      </form>

      {/* Media Picker Drawer */}
      <MediaPickerDrawer
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleFaviconSelect}
        accept="image"
        uploadFolder="photos"
        confirmLabel={isSavingFavicon ? "Saving…" : "Save Favicon"}
      />
    </div>
  );
}