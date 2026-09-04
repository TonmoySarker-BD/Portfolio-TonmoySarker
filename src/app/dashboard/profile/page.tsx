"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema } from "@/lib/validations";
import { toast } from "sonner";
import { Save, Loader2, ImageIcon } from "lucide-react";
import { getProfile, updateProfile } from "@/actions/profile";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
  });

  const avatarUrl = watch("avatarUrl");

  useEffect(() => {
    let mounted = true;
    getProfile().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          const p = res.data;
          reset({
            name: p.name || "",
            title: p.title || "",
            bio: p.bio || "",
            avatarUrl: p.avatarUrl || "",
            email: p.email || "",
            phone: p.phone || "",
            location: p.location || "",
            githubUrl: p.githubUrl || "",
            linkedinUrl: p.linkedinUrl || "",
            twitterUrl: p.twitterUrl || "",
            websiteUrl: p.websiteUrl || "",
          });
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
      const res = await updateProfile(data);
      if (res.success) {
        toast.success("Profile updated successfully");
      } else {
        toast.error(res.error || "Failed to update profile");
      }
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
        Loading profile...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSaving}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl bg-card p-6 border rounded-lg">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Name</label>
            <input
              {...register("name")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message as string}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Title</label>
            <input
              {...register("title")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="text-sm font-medium leading-none">Profile Image (Avatar)</label>
          <div className="flex items-start gap-4">
            <div className="relative w-24 h-24 rounded-full border overflow-hidden bg-muted flex items-center justify-center shrink-0">
              {avatarUrl ? (
                <Image src={avatarUrl} alt="Avatar" fill className="object-cover" unoptimized />
              ) : (
                <ImageIcon className="w-8 h-8 text-muted-foreground/50" />
              )}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex gap-2">
                <input
                  {...register("avatarUrl")}
                  placeholder="https://..."
                  className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 px-4 whitespace-nowrap"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Select
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Used in the hero section.</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium leading-none">Bio</label>
          <textarea
            {...register("bio")}
            className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Email</label>
            <input
              {...register("email")}
              type="email"
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Phone</label>
            <input
              {...register("phone")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Location</label>
            <input
              {...register("location")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">GitHub URL</label>
            <input
              {...register("githubUrl")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">LinkedIn URL</label>
            <input
              {...register("linkedinUrl")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Twitter URL</label>
            <input
              {...register("twitterUrl")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium leading-none">Website URL</label>
            <input
              {...register("websiteUrl")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>
      </form>

      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          setValue("avatarUrl", url, { shouldDirty: true });
          setIsMediaPickerOpen(false);
        }}
      />
    </div>
  );
}