"use client";

import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Save,
  Loader2,
  Upload,
  ImageIcon,
  X,
  CheckCircle2,
  Globe,
  BarChart2,
} from "lucide-react";
import { getSettings, updateSetting } from "@/actions/settings";
import Image from "next/image";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [faviconUploading, setFaviconUploading] = useState(false);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  useEffect(() => {
    let mounted = true;
    getSettings().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          reset(res.data);
          if (res.data.faviconUrl) {
            setFaviconUrl(res.data.faviconUrl);
          }
        } else if (res.error) {
          toast.error(res.error);
        }
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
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

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/x-icon", "image/vnd.microsoft.icon", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload a PNG, JPEG, WebP, SVG, or ICO file.");
      return;
    }

    // Validate size (max 512 KB)
    if (file.size > 512 * 1024) {
      toast.error("Favicon must be smaller than 512 KB.");
      return;
    }

    setFaviconUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "logos");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");

      const { url } = (await res.json()) as { url: string };
      setFaviconUrl(url);
      setValue("faviconUrl", url);
      toast.success("Favicon uploaded. Click Save to apply.");
    } catch {
      toast.error("Favicon upload failed. Please try again.");
    } finally {
      setFaviconUploading(false);
      // Reset the file input so the same file can be re-selected
      if (faviconInputRef.current) faviconInputRef.current.value = "";
    }
  };

  const clearFavicon = () => {
    setFaviconUrl(null);
    setValue("faviconUrl", "");
    if (faviconInputRef.current) faviconInputRef.current.value = "";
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
          <div className="flex items-center gap-2 text-sm font-semibold">
            <ImageIcon className="w-4 h-4 text-primary" />
            <span>Favicon & Site Icon</span>
          </div>
          <p className="text-xs text-muted-foreground -mt-2">
            Upload an image from your media library to use as the browser tab icon.
            Recommended: 32×32 or 64×64 PNG/ICO. Falls back to{" "}
            <code className="font-mono text-[11px] bg-muted px-1 py-0.5 rounded">/favicon.ico</code>{" "}
            if not set.
          </p>

          {/* Hidden file input */}
          <input
            ref={faviconInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/x-icon,image/vnd.microsoft.icon,image/svg+xml"
            className="hidden"
            onChange={handleFaviconUpload}
          />

          {/* URL is stored in the form so it's included in onSubmit */}
          <input type="hidden" {...register("faviconUrl")} />

          <div className="flex items-start gap-5 flex-wrap">
            {/* Preview box */}
            <div className="relative w-20 h-20 rounded-xl border-2 border-dashed border-border/60 bg-muted/30 flex items-center justify-center shrink-0 overflow-hidden">
              {faviconUrl ? (
                <>
                  <Image
                    src={faviconUrl}
                    alt="Favicon preview"
                    fill
                    unoptimized
                    className="object-contain p-2"
                  />
                  <button
                    type="button"
                    onClick={clearFavicon}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center shadow-sm hover:bg-destructive/80 transition-colors"
                    title="Remove favicon"
                  >
                    <X size={11} />
                  </button>
                </>
              ) : (
                <ImageIcon className="w-7 h-7 text-muted-foreground/40" />
              )}
            </div>

            {/* Upload & status */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => faviconInputRef.current?.click()}
                disabled={faviconUploading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border/70 bg-background hover:bg-muted/40 text-sm font-medium transition-colors disabled:opacity-50"
              >
                {faviconUploading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Upload size={15} className="text-primary" />
                )}
                {faviconUploading ? "Uploading…" : "Upload from Media Library"}
              </button>

              {faviconUrl && (
                <div className="flex items-start gap-2 text-xs text-muted-foreground max-w-xs">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span className="break-all">{faviconUrl}</span>
                </div>
              )}

              <p className="text-[11px] text-muted-foreground">
                PNG, JPEG, WebP, SVG, ICO · Max 512 KB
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
    </div>
  );
}