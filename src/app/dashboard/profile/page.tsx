"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema } from "@/lib/validations";
import { toast } from "sonner";
import { Save } from "lucide-react";
// Mock actions since they are not provided, replace with actual imports later.
// import { getProfile, updateProfile } from "@/lib/actions/profile";

export default function ProfilePage() {
  const [_loading, _setLoading] = useState(true);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    // getProfile().then(data => { reset(data); // setLoading(false); });
    // setLoading(false);
  }, [reset]);

  const onSubmit = async (data: import("@/types").Profile) => {
    try {
      // await updateProfile(data);
      void data;
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
        <button onClick={handleSubmit(onSubmit)} className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </button>
      </div>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Name</label>
            <input {...register("name")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Title</label>
            <input {...register("title")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium leading-none">Bio</label>
          <textarea {...register("bio")} className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Email</label>
            <input {...register("email")} type="email" className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Phone</label>
            <input {...register("phone")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Location</label>
            <input {...register("location")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">GitHub URL</label>
            <input {...register("githubUrl")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">LinkedIn URL</label>
            <input {...register("linkedinUrl")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Twitter URL</label>
            <input {...register("twitterUrl")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Website URL</label>
            <input {...register("websiteUrl")} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
        </div>
      </form>
    </div>
  );
}