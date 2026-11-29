"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  X,
  Loader2,
  ImageIcon,
  FolderKanban,
  Save,
  Link2,
  FileText,
  Layers,
  Star,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
} from "@/actions/projects";
import { getSkills } from "@/actions/skills";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import {
  ProjectCard,
  ProjectGridSkeleton,
} from "@/components/public/project-card";
import { TechIcon } from "@/components/public/tech-icons";
import { Drawer } from "@/components/ui/drawer";
import type { Project, Skill } from "@/types";

const INPUT_CLASS =
  "flex h-11 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all";

function slugifyTitle(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function ProjectsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [projects, setProjects] = useState<Project[]>([]);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [description, setDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [techStack, setTechStack] = useState<string[]>([]);
  const [techInput, setTechInput] = useState("");
  const [featured, setFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState<number>(1);

  const loadProjects = async () => {
    const res = await getProjects();
    if (res.success && res.data) {
      setProjects(res.data);
    } else if (res.error) {
      toast.error(res.error);
    }
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([getProjects(), getSkills()]).then(([projRes, skillsRes]) => {
      if (!mounted) return;
      if (projRes.success && projRes.data) {
        setProjects(projRes.data);
      } else if (projRes.error) {
        toast.error(projRes.error);
      }
      if (skillsRes.success && skillsRes.data) {
        setAllSkills(skillsRes.data);
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSlugTouched(false);
    setThumbnailUrl("");
    setDescription("");
    setLongDescription("");
    setLiveUrl("");
    setGithubUrl("");
    setTechStack([]);
    setTechInput("");
    setFeatured(false);
    setSortOrder(projects.length + 1);
    setIsFormOpen(true);
  };

  const openEditForm = (project: Project, idx: number) => {
    setEditingId(project.id);
    setTitle(project.title || "");
    setSlug(project.slug || "");
    setSlugTouched(true);
    setThumbnailUrl(project.thumbnailUrl || "");
    setDescription(project.description || "");
    setLongDescription(project.longDescription || "");
    setLiveUrl(project.liveUrl || "");
    setGithubUrl(project.githubUrl || "");
    setTechStack(
      Array.isArray(project.techStack) ? (project.techStack as string[]) : [],
    );
    setTechInput("");
    setFeatured(Boolean(project.featured));
    setSortOrder(project.sortOrder ?? idx + 1);
    setIsFormOpen(true);
  };

  // Handle ?new=1 and ?edit=<id> redirects from legacy routes or quick actions
  const newParam = searchParams.get("new");
  const editParam = searchParams.get("edit");

  useEffect(() => {
    if (loading) return;
    if (newParam === "1") {
      const timer = window.setTimeout(() => {
        openAddForm();
        router.replace("/dashboard/projects", { scroll: false });
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (editParam) {
      const idx = projects.findIndex((p) => p.id === editParam);
      if (idx !== -1) {
        const target = projects[idx];
        const timer = window.setTimeout(() => {
          openEditForm(target, idx);
          router.replace("/dashboard/projects", { scroll: false });
        }, 0);
        return () => window.clearTimeout(timer);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, newParam, editParam]);

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingId && !slugTouched) {
      setSlug(slugifyTitle(val));
    }
  };

  const addTechItems = () => {
    const raw = techInput.trim();
    if (!raw) return;
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setTechStack((prev) => {
      const existingLower = new Set(prev.map((t) => t.toLowerCase()));
      const additions = parts.filter(
        (p) => !existingLower.has(p.toLowerCase()),
      );
      return [...prev, ...additions];
    });
    setTechInput("");
  };

  const toggleSkillInStack = (skillName: string) => {
    setTechStack((prev) =>
      prev.includes(skillName)
        ? prev.filter((s) => s !== skillName)
        : [...prev, skillName],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      toast.error("Title and Slug are required");
      return;
    }

    setIsSubmitting(true);
    const payload = {
      title: title.trim(),
      slug: slugifyTitle(slug) || slug.trim(),
      description: description.trim() || null,
      longDescription: longDescription.trim() || null,
      thumbnailUrl: thumbnailUrl.trim() || "",
      liveUrl: liveUrl.trim() || "",
      githubUrl: githubUrl.trim() || "",
      techStack,
      featured,
      sortOrder: editingId
        ? Math.max(1, Number(sortOrder) || 1)
        : projects.length + 1,
    };

    try {
      const res = editingId
        ? await updateProject(editingId, payload)
        : await createProject(payload);

      if (res.success) {
        toast.success(
          editingId
            ? "Project updated successfully"
            : "Project added successfully",
        );
        closeForm();
        await loadProjects();
      } else {
        toast.error(res.error || "Failed to save project");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save project",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    const previous = projects;
    setProjects((current) => current.filter((p) => p.id !== id));

    const res = await deleteProject(id);
    if (!res.success) {
      setProjects(previous);
      toast.error(res.error || "Failed to delete project");
    } else {
      toast.success("Project deleted successfully");
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const previous = projects;
    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const withNewOrder = reordered.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));

    setProjects(withNewOrder);

    const res = await reorderProjects(
      withNewOrder.map((item) => ({
        id: item.id,
        sortOrder: item.sortOrder ?? 1,
      })),
    );

    if (!res.success) {
      setProjects(previous);
      toast.error(res.error || "Failed to reorder projects");
    } else {
      toast.success("Display order updated");
    }
  };

  const drawerFooter = (
    <div className="flex items-center justify-between gap-4">
      <p className="text-xs text-muted-foreground">* Required fields</p>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={closeForm}
          className="px-5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-border text-slate-600 dark:text-muted-foreground hover:bg-slate-50 dark:hover:bg-muted transition-colors font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          form="project-form"
          disabled={isSubmitting}
          className="px-5 py-2.5 text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-semibold disabled:opacity-50 inline-flex items-center gap-2 shadow-sm"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isSubmitting
            ? "Saving..."
            : editingId
              ? "Save Changes"
              : "Add Project"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage portfolio projects, thumbnails, featured visibility, and
            display order.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </button>
      </div>

      {loading ? (
        <ProjectGridSkeleton count={3} />
      ) : projects.length === 0 ? (
        <div className="p-12 text-center border border-dashed rounded-3xl text-muted-foreground bg-muted/20">
          <FolderKanban className="w-10 h-10 mx-auto mb-3 opacity-35 text-primary" />
          <p className="text-base font-semibold text-foreground">
            No projects found
          </p>
          <p className="text-sm mt-1">
            Click &quot;Add Project&quot; to publish your first project.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={{
                ...project,
                techStack: (project.techStack || []) as string[],
              }}
              index={index}
              totalCount={projects.length}
              onEdit={() => openEditForm(project, index)}
              onDelete={() => handleDelete(project.id)}
              onMove={(dir) => handleMove(index, dir)}
            />
          ))}
        </div>
      )}

      {/* Right-side Add / Edit Project Drawer */}
      <Drawer
        isOpen={isFormOpen}
        onClose={() => {
          if (!isMediaPickerOpen) closeForm();
        }}
        title={editingId ? "Edit Project" : "Add Project"}
        description={
          editingId
            ? "Update project details, thumbnail, links, and tech stack."
            : "Add a new software engineering project to your portfolio."
        }
        width="md:w-[700px]"
        footer={drawerFooter}
      >
        <form
          id="project-form"
          onSubmit={handleSubmit}
          className="px-8 py-6 space-y-6"
        >
          {/* Section 1: Project Identity & Thumbnail */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <FolderKanban className="w-3.5 h-3.5 text-primary" />
              <span>Project Identity &amp; Thumbnail</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Cover Thumbnail
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                <div className="relative w-full sm:w-40 aspect-video rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background overflow-hidden flex items-center justify-center shrink-0">
                  {thumbnailUrl ? (
                    <Image
                      src={thumbnailUrl}
                      alt="Project thumbnail"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <FolderKanban className="w-6 h-6 text-muted-foreground/40" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setIsMediaPickerOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background hover:bg-slate-50 dark:hover:bg-muted transition-colors"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-primary" />
                      Browse Media
                    </button>
                    {thumbnailUrl && (
                      <button
                        type="button"
                        onClick={() => setThumbnailUrl("")}
                        className="px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="Or paste thumbnail URL (https://...)"
                    className="flex h-9 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3 py-1 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Portfolio & CMS Dashboard"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="e.g. portfolio-cms-dashboard"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-4 py-3 cursor-pointer select-none">
              <div className="flex items-center gap-2.5">
                <Star
                  className={`w-4 h-4 ${
                    featured
                      ? "text-amber-500 fill-amber-500"
                      : "text-muted-foreground"
                  }`}
                />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Featured on Homepage
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Show this project in the homepage Featured Projects section.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/30"
              />
            </label>
          </div>

          {/* Section 2: Descriptions */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <FileText className="w-3.5 h-3.5 text-primary" />
              <span>Descriptions</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Short Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary shown on project cards..."
                className="flex min-h-21 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Long Description / Case Study
              </label>
              <textarea
                rows={5}
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                placeholder="Architecture, challenges solved, key features..."
                className="flex min-h-30 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Section 3: Links */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Link2 className="w-3.5 h-3.5 text-primary" />
              <span>Project Links</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Live Demo URL
                </label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://example.com"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  GitHub / Source URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Tech Stack */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span>Tech Stack ({techStack.length})</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTechItems();
                  }
                }}
                placeholder="Add technologies (comma-separated, press Enter)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={addTechItems}
                className="px-4 h-11 text-sm rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background hover:bg-slate-50 dark:hover:bg-muted font-semibold shrink-0 transition-colors"
              >
                Add
              </button>
            </div>

            {techStack.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-background border border-slate-200 dark:border-border shadow-2xs"
                  >
                    <TechIcon name={tech} className="w-3.5 h-3.5" />
                    {tech}
                    <button
                      type="button"
                      onClick={() => toggleSkillInStack(tech)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-border text-xs text-muted-foreground text-center">
                No technologies added yet. Type above or pick from your skills
                library below.
              </div>
            )}

            {allSkills.length > 0 && (
              <div className="pt-3 border-t border-border/50 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Quick Pick from Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {allSkills.map((skill) => {
                    const selected = techStack.includes(skill.name);
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => toggleSkillInStack(skill.name)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border transition-all ${
                          selected
                            ? "bg-primary/15 border-primary text-primary font-semibold"
                            : "bg-white dark:bg-background border-slate-200 dark:border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                        }`}
                      >
                        <TechIcon name={skill.name} className="w-3 h-3" />
                        {skill.name}
                        {selected && <Check className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Edit-only Display Index */}
          {editingId && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Display Index
                </p>
                <p className="text-xs text-muted-foreground">
                  Lower index appears first on the portfolio.
                </p>
              </div>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(Math.max(1, Number(e.target.value) || 1))
                }
                className="flex h-10 w-24 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3 py-2 text-sm font-mono font-bold text-center focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          )}
        </form>
      </Drawer>

      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          setThumbnailUrl(url);
          setIsMediaPickerOpen(false);
        }}
        accept="image"
        uploadFolder="photos"
        confirmLabel="Use Thumbnail"
      />
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 space-y-6">
          <div className="h-12 w-48 rounded-xl bg-muted animate-pulse" />
          <div className="rounded-3xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#06070b] p-6 sm:p-10 shadow-lg">
            <ProjectGridSkeleton count={3} />
          </div>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
