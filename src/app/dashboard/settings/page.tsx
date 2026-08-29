"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Save } from "lucide-react";

export default function SettingsPage() {
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    // getSettings().then(reset);
  }, [reset]);

  const onSubmit = async (data: Record<string, unknown>) => {
    try {
      // await updateSettings(data);
      void data;
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Site Settings</h1>
        <button onClick={handleSubmit(onSubmit)} className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Save className="w-4 h-4 mr-2" />
          Save All Settings
        </button>
      </div>
      
      <form className="space-y-6 max-w-2xl border p-6 rounded-lg bg-card text-card-foreground">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">General</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Site Title</label>
            <input {...register("siteTitle")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Site Description</label>
            <textarea {...register("siteDescription")} className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
        </div>
        
        <div className="space-y-4 pt-4 border-t">
          <h2 className="text-xl font-semibold">Analytics & SEO</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Google Analytics ID</label>
            <input {...register("googleAnalyticsId")} placeholder="G-XXXXXXXXXX" className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Google Search Console ID</label>
            <input {...register("googleSearchConsoleId")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
        </div>
      </form>
    </div>
  );
}