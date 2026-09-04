"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectSchema } from "@/lib/validations";
import { toast } from "sonner";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import { getProject, updateProject } from "@/actions/projects";

export default function EditProjectPage() {
  const router = useRouter();
  const routeParams = useParams();
  const id = typeof routeParams?.id === "string" ? routeParams.id : "";
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(projectSchema),
  });

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    getProject(id).then((res) => {
      if (!mounted) return;
      if (res.success && res.data) {
        const p = res.data;
        const techStackStr = Array.isArray(p.techStack) ? (p.techStack as string[]).join(", ") : "";
        reset({
          title: p.title,
          slug: p.slug,
          description: p.description || "",
          longDescription: p.longDescription || "",
          thumbnailUrl: p.thumbnailUrl || "",
          liveUrl: p.liveUrl || "",
          githubUrl: p.githubUrl || "",
          techStack: techStackStr as unknown as string[],
          featured: p.featured || false,
        });
      } else {
        toast.error(res.error || "Failed to load project");
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [id, reset]);

  const onSubmit = async (data: Record<string, unknown>) => {
    setIsSubmitting(true);
    try {
      if (typeof data.techStack === "string") {
        data.techStack = data.techStack.split(",").map((s: string) => s.trim()).filter(Boolean);
      }
      const res = await updateProject(id, data);
      if (res.success) {
        toast.success("Project updated successfully");
        router.push("/dashboard/projects");
      } else {
        toast.error(res.error || "Failed to update project");
      }
    } catch {
      toast.error("Failed to update project");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
        Loading project details...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/projects" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Edit Project</h1>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <form className="space-y-6 max-w-2xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <input
              {...register("title")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message as string}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Slug</label>
            <input
              {...register("slug")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
            {errors.slug && <p className="text-sm text-red-500">{errors.slug.message as string}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Description</label>
          <textarea
            {...register("description")}
            className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Long Description</label>
          <textarea
            {...register("longDescription")}
            className="flex min-h-[150px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Live URL</label>
            <input
              {...register("liveUrl")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">GitHub URL</label>
            <input
              {...register("githubUrl")}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Tech Stack (comma separated)</label>
          <input
            {...register("techStack")}
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            placeholder="React, Next.js, Tailwind"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            {...register("featured")}
            id="featured"
            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
          <label htmlFor="featured" className="text-sm font-medium leading-none">
            Featured Project
          </label>
        </div>
      </form>
    </div>
  );
}