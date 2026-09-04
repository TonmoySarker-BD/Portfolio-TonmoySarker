"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Save, Loader2 } from "lucide-react";
import { getSettings, updateSetting } from "@/actions/settings";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    let mounted = true;
    getSettings().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          reset(res.data);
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
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Site Settings</h1>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSaving}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isSaving ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      <form className="space-y-6 max-w-2xl border p-6 rounded-lg bg-card text-card-foreground">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">General</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Site Title</label>
            <input
              {...register("siteTitle")}
              placeholder="Tonmoy Sarker - Portfolio"
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Site Description</label>
            <textarea
              {...register("siteDescription")}
              placeholder="Full-Stack Software Programmer specializing in Next.js, Node.js, and Cloud..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <h2 className="text-xl font-semibold">Analytics & SEO</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Google Analytics ID</label>
            <input
              {...register("googleAnalyticsId")}
              placeholder="G-XXXXXXXXXX"
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Google Search Console ID</label>
            <input
              {...register("googleSearchConsoleId")}
              placeholder="google-site-verification=..."
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>
      </form>
    </div>
  );
}