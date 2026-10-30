"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  X,
  Loader2,
  Edit,
  ImageIcon,
  Save,
  ChevronLeft,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import { toast } from "sonner";
import {
  getSkillCategories,
  createSkillCategory,
  deleteSkillCategory,
  updateSkillCategory,
  reorderSkillCategories,
  getSkills,
  createSkill,
  deleteSkill,
  updateSkill,
  reorderSkills,
} from "@/actions/skills";
import type { Skill, SkillCategory } from "@/types";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import Image from "next/image";
import { TechIcon } from "@/components/public/tech-icons";

export default function SkillsPage() {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  // Tabs
  const [activeTab, setActiveTab] = useState<"categories" | "skills">("skills");

  // Media Picker
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<"categoryImage" | "skillLogo" | null>(null);

  // Category Form State
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [categoryImage, setCategoryImage] = useState("");

  // Skill Form State
  const [isSkillFormOpen, setIsSkillFormOpen] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState("");
  const [skillDesc, setSkillDesc] = useState("");
  const [skillLogo, setSkillLogo] = useState("");
  const [skillCategoryId, setSkillCategoryId] = useState("");
  const [skillProficiency, setSkillProficiency] = useState(85);
  const [skillPosition, setSkillPosition] = useState(1);

  // Drag & Drop State
  const [draggedSkill, setDraggedSkill] = useState<{ id: string; categoryId: string } | null>(null);
  const [dragOverSkillId, setDragOverSkillId] = useState<string | null>(null);
  const [draggedCategoryId, setDraggedCategoryId] = useState<string | null>(null);
  const [dragOverCategoryId, setDragOverCategoryId] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([getSkillCategories(), getSkills()]).then(([catRes, skillRes]) => {
      if (mounted) {
        if (catRes.success && catRes.data) setCategories(catRes.data);
        if (skillRes.success && skillRes.data) setSkills(skillRes.data);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const refreshData = async () => {
    const [catRes, skillRes] = await Promise.all([getSkillCategories(), getSkills()]);
    if (catRes.success && catRes.data) setCategories(catRes.data);
    if (skillRes.success && skillRes.data) setSkills(skillRes.data);
  };

  /* ─────────────────────────────────────────────────────────
     CATEGORY HANDLERS
  ───────────────────────────────────────────────────────── */
  const openCategoryForm = (cat?: SkillCategory) => {
    if (cat) {
      setEditingCategoryId(cat.id);
      setCategoryName(cat.name);
      setCategoryDesc(cat.description || "");
      setCategoryImage(cat.image || "");
    } else {
      setEditingCategoryId(null);
      setCategoryName("");
      setCategoryDesc("");
      setCategoryImage("");
    }
    setIsCategoryFormOpen(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    setIsSubmitting(true);

    const existingCat = editingCategoryId
      ? categories.find((c) => c.id === editingCategoryId)
      : null;

    const payload = {
      name: categoryName,
      description: categoryDesc,
      image: categoryImage,
      sortOrder: existingCat ? (existingCat.sortOrder ?? categories.indexOf(existingCat) + 1) : categories.length + 1,
    };

    const res = editingCategoryId
      ? await updateSkillCategory(editingCategoryId, payload)
      : await createSkillCategory(payload);

    if (res.success) {
      toast.success(editingCategoryId ? "Category updated" : "Category added");
      setIsCategoryFormOpen(false);
      refreshData();
    } else {
      toast.error(res.error || "Failed to save category");
    }
    setIsSubmitting(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Are you sure? This will delete all skills in this category.")) return;
    const res = await deleteSkillCategory(id);
    if (res.success) {
      toast.success("Category deleted");
      refreshData();
    } else {
      toast.error(res.error || "Failed to delete category");
    }
  };

  const handleMoveCategoryToIndex = async (categoryId: string, targetIndex: number) => {
    const currentIndex = categories.findIndex((c) => c.id === categoryId);
    if (currentIndex === -1 || currentIndex === targetIndex) return;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const updatedCategories = [...categories];
    const [movedCat] = updatedCategories.splice(currentIndex, 1);
    updatedCategories.splice(targetIndex, 0, movedCat);

    const reorderedWithSort = updatedCategories.map((c, idx) => ({
      ...c,
      sortOrder: idx + 1,
    }));

    const previousCategories = categories;
    setCategories(reorderedWithSort);

    const res = await reorderSkillCategories(
      reorderedWithSort.map((c) => ({ id: c.id, sortOrder: c.sortOrder ?? 0 }))
    );

    if (res.success) {
      toast.success(`Moved "${movedCat.name}" to position #${targetIndex + 1}`);
    } else {
      setCategories(previousCategories);
      toast.error(res.error || "Failed to update category order");
    }
  };

  /* ─────────────────────────────────────────────────────────
     SKILL HANDLERS & SORTING
  ───────────────────────────────────────────────────────── */
  const openSkillForm = (skill?: Skill) => {
    if (skill) {
      const catSkills = skills.filter((s) => s.categoryId === skill.categoryId);
      const currentPos = catSkills.findIndex((s) => s.id === skill.id);
      setEditingSkillId(skill.id);
      setSkillName(skill.name);
      setSkillDesc(skill.description || "");
      setSkillLogo(skill.logoUrl || "");
      setSkillCategoryId(skill.categoryId);
      setSkillProficiency(skill.proficiency ?? 85);
      setSkillPosition(currentPos !== -1 ? currentPos + 1 : catSkills.length + 1);
    } else {
      const defaultCategoryId = categories[0]?.id || "";
      const catSkills = skills.filter((s) => s.categoryId === defaultCategoryId);
      setEditingSkillId(null);
      setSkillName("");
      setSkillDesc("");
      setSkillLogo("");
      setSkillCategoryId(defaultCategoryId);
      setSkillProficiency(85);
      setSkillPosition(catSkills.length + 1);
    }
    setIsSkillFormOpen(true);
  };

  const handleMoveSkillToIndex = async (
    categoryId: string,
    skillId: string,
    targetIndex: number
  ) => {
    const catSkills = skills.filter((s) => s.categoryId === categoryId);
    const currentIndex = catSkills.findIndex((s) => s.id === skillId);
    if (currentIndex === -1 || currentIndex === targetIndex) return;
    if (targetIndex < 0 || targetIndex >= catSkills.length) return;

    const updatedCatSkills = [...catSkills];
    const [movedSkill] = updatedCatSkills.splice(currentIndex, 1);
    updatedCatSkills.splice(targetIndex, 0, movedSkill);

    const reorderedWithSort = updatedCatSkills.map((s, idx) => ({
      ...s,
      sortOrder: idx + 1,
    }));

    const previousSkills = skills;
    setSkills((prev) => {
      const otherSkills = prev.filter((s) => s.categoryId !== categoryId);
      return [...otherSkills, ...reorderedWithSort];
    });

    const res = await reorderSkills(
      reorderedWithSort.map((s) => ({
        id: s.id,
        sortOrder: s.sortOrder ?? 0,
      }))
    );

    if (res.success) {
      toast.success(`Moved "${movedSkill.name}" to position #${targetIndex + 1}`);
    } else {
      setSkills(previousSkills);
      toast.error(res.error || "Failed to update skill order");
    }
  };

  const handleSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim() || !skillCategoryId) return;
    setIsSubmitting(true);

    const catSkills = skills.filter(
      (s) => s.categoryId === skillCategoryId && s.id !== editingSkillId
    );
    const totalPositions = catSkills.length + 1;
    const clampedPosition = Math.max(1, Math.min(Number(skillPosition) || totalPositions, totalPositions));

    const payload = {
      name: skillName,
      description: skillDesc,
      logoUrl: skillLogo,
      categoryId: skillCategoryId,
      proficiency: Number(skillProficiency),
      sortOrder: clampedPosition,
    };

    const res = editingSkillId
      ? await updateSkill(editingSkillId, payload)
      : await createSkill(payload);

    if (res.success) {
      // Fetch latest skills and normalize sortOrder in this category so position is exact
      const latestSkillsRes = await getSkills();
      if (latestSkillsRes.success && latestSkillsRes.data) {
        const latestAll = latestSkillsRes.data;
        const targetSkill = editingSkillId
          ? latestAll.find((s) => s.id === editingSkillId)
          : latestAll
              .filter((s) => s.categoryId === skillCategoryId && s.name === skillName)
              .slice(-1)[0];

        if (targetSkill) {
          const otherInCat = latestAll.filter(
            (s) => s.categoryId === skillCategoryId && s.id !== targetSkill.id
          );
          otherInCat.splice(clampedPosition - 1, 0, targetSkill);
          const normalizedUpdates = otherInCat.map((s, idx) => ({
            id: s.id,
            sortOrder: idx + 1,
          }));
          await reorderSkills(normalizedUpdates);
        }
      }

      toast.success(editingSkillId ? "Skill updated" : "Skill added");
      setIsSkillFormOpen(false);
      await refreshData();
    } else {
      toast.error(res.error || "Failed to save skill");
    }
    setIsSubmitting(false);
  };

  const handleDeleteSkill = async (id: string) => {
    if (!confirm("Are you sure you want to delete this skill?")) return;
    const res = await deleteSkill(id);
    if (res.success) {
      toast.success("Skill deleted");
      refreshData();
    } else {
      toast.error(res.error || "Failed to delete skill");
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
        <p className="font-medium">Loading skills...</p>
      </div>
    );
  }

  // Compute available positions for the currently selected category in the Skill Form
  const formCategorySkills = skills.filter(
    (s) => s.categoryId === skillCategoryId && s.id !== editingSkillId
  );
  const maxSkillPosition = formCategorySkills.length + 1;

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Skills Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage skill categories, individual skills, and their display order.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-muted p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("categories")}
            className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "categories"
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Categories
          </button>
          <button
            onClick={() => setActiveTab("skills")}
            className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "skills"
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Skills
          </button>
        </div>
      </div>

      {/* ════════════ CATEGORIES TAB ════════════ */}
      {activeTab === "categories" && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold">Skill Categories</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Drag cards, use the arrows, or pick a position number (#1, #2...) to reorder categories.
              </p>
            </div>
            <button
              onClick={() => openCategoryForm()}
              className="inline-flex items-center rounded-xl bg-primary text-primary-foreground h-10 px-4 text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </button>
          </div>

          {isCategoryFormOpen && (
            <form
              onSubmit={handleCategorySubmit}
              className="p-6 border border-border/60 rounded-2xl bg-card shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-lg font-bold">
                  {editingCategoryId ? "Edit Category" : "New Category"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCategoryFormOpen(false)}
                  className="p-1.5 hover:bg-muted rounded-md text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Category Name</label>
                  <input
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Description</label>
                  <input
                    value={categoryDesc}
                    onChange={(e) => setCategoryDesc(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-semibold">Category Image (Optional)</label>
                  <div className="flex gap-3 items-center">
                    {categoryImage ? (
                      <div className="w-16 h-16 rounded-xl border overflow-hidden relative shrink-0 bg-muted">
                        <Image
                          src={categoryImage}
                          fill
                          className="object-cover"
                          alt="Category"
                          unoptimized
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl border bg-muted flex items-center justify-center shrink-0">
                        <ImageIcon className="w-6 h-6 text-muted-foreground/40" />
                      </div>
                    )}
                    <div className="flex gap-2 w-full max-w-sm">
                      <input
                        value={categoryImage}
                        onChange={(e) => setCategoryImage(e.target.value)}
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                        placeholder="https://..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setMediaTarget("categoryImage");
                          setIsMediaPickerOpen(true);
                        }}
                        className="px-4 bg-secondary text-secondary-foreground rounded-xl text-sm font-bold shadow-sm flex items-center shrink-0"
                      >
                        <ImageIcon className="w-4 h-4 mr-2" /> Browse
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground h-11 px-6 font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Category
                </button>
              </div>
            </form>
          )}

          {categories.length === 0 && !isCategoryFormOpen ? (
            <div className="p-12 border border-dashed rounded-3xl text-center text-muted-foreground bg-muted/20">
              No categories found. Create one first!
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat, idx) => {
                const isDragOver = dragOverCategoryId === cat.id && draggedCategoryId !== cat.id;
                return (
                  <div
                    key={cat.id}
                    draggable
                    onDragStart={() => setDraggedCategoryId(cat.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (draggedCategoryId && draggedCategoryId !== cat.id) {
                        setDragOverCategoryId(cat.id);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverCategoryId === cat.id) setDragOverCategoryId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverCategoryId(null);
                      if (draggedCategoryId && draggedCategoryId !== cat.id) {
                        handleMoveCategoryToIndex(draggedCategoryId, idx);
                      }
                      setDraggedCategoryId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedCategoryId(null);
                      setDragOverCategoryId(null);
                    }}
                    className={`p-5 border rounded-2xl bg-card shadow-sm hover:shadow-md transition-all group flex flex-col justify-between cursor-grab active:cursor-grabbing ${
                      isDragOver
                        ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                        : "border-border/60"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <GripVertical className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                          {cat.image ? (
                            <div className="w-12 h-12 rounded-xl relative overflow-hidden bg-muted shadow-sm">
                              <Image
                                src={cat.image}
                                fill
                                className="object-cover"
                                alt={cat.name}
                                unoptimized
                              />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shadow-sm">
                              {cat.name.charAt(0)}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <select
                            aria-label={`Position for category ${cat.name}`}
                            title="Change category position"
                            value={idx}
                            onChange={(e) =>
                              handleMoveCategoryToIndex(cat.id, Number(e.target.value))
                            }
                            className="h-7 px-2 rounded-lg text-xs font-bold bg-muted/80 hover:bg-muted text-foreground border border-border/60 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            {categories.map((_, posIdx) => (
                              <option key={posIdx} value={posIdx}>
                                #{posIdx + 1}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveCategoryToIndex(cat.id, idx - 1)}
                            title="Move earlier"
                            className="p-1.5 bg-secondary text-secondary-foreground rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <ChevronLeft size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === categories.length - 1}
                            onClick={() => handleMoveCategoryToIndex(cat.id, idx + 1)}
                            title="Move later"
                            className="p-1.5 bg-secondary text-secondary-foreground rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <ChevronRight size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openCategoryForm(cat)}
                            title="Edit category"
                            className="p-1.5 bg-secondary text-secondary-foreground rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            title="Delete category"
                            className="p-1.5 bg-secondary text-secondary-foreground rounded-lg hover:bg-destructive hover:text-destructive-foreground transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{cat.name}</h3>
                        {cat.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="pt-4 mt-4 border-t border-border/50 text-xs text-muted-foreground font-medium">
                      {skills.filter((s) => s.categoryId === cat.id).length} Skills attached
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ════════════ SKILLS TAB ════════════ */}
      {activeTab === "skills" && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <div>
              <h2 className="text-xl font-bold">All Skills</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Drag skills, click arrows, or select a position (#1, #2...) to set the order within each category.
              </p>
            </div>
            <button
              onClick={() => {
                if (categories.length === 0) {
                  toast.error("Please create a category first!");
                  setActiveTab("categories");
                  return;
                }
                openSkillForm();
              }}
              className="inline-flex items-center rounded-xl bg-primary text-primary-foreground h-10 px-4 text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5 w-fit"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Skill
            </button>
          </div>

          {isSkillFormOpen && (
            <form
              onSubmit={handleSkillSubmit}
              className="p-6 border border-border/60 rounded-2xl bg-card shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-lg font-bold">
                  {editingSkillId ? "Edit Skill" : "New Skill"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSkillFormOpen(false)}
                  className="p-1.5 hover:bg-muted rounded-md text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Skill Name</label>
                  <input
                    value={skillName}
                    onChange={(e) => setSkillName(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Category</label>
                  <select
                    value={skillCategoryId}
                    onChange={(e) => {
                      const newCatId = e.target.value;
                      setSkillCategoryId(newCatId);
                      const targetCatSkills = skills.filter(
                        (s) => s.categoryId === newCatId && s.id !== editingSkillId
                      );
                      setSkillPosition(targetCatSkills.length + 1);
                    }}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                    required
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Position in Category</label>
                  <select
                    value={skillPosition}
                    onChange={(e) => setSkillPosition(Number(e.target.value))}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  >
                    {Array.from({ length: maxSkillPosition }, (_, i) => i + 1).map((pos) => (
                      <option key={pos} value={pos}>
                        #{pos} {pos === 1 ? "(Show First)" : pos === maxSkillPosition ? "(Last)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2 sm:col-span-3">
                  <label className="text-sm font-semibold">Description (Optional)</label>
                  <input
                    value={skillDesc}
                    onChange={(e) => setSkillDesc(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2 sm:col-span-3">
                  <label className="text-sm font-semibold">
                    Skill Logo (Optional URL or Picker)
                  </label>
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 rounded-xl border bg-muted flex items-center justify-center shrink-0 shadow-sm overflow-hidden relative">
                      {skillLogo ? (
                        <Image
                          src={skillLogo}
                          fill
                          className="object-contain p-1"
                          alt="Logo"
                          unoptimized
                        />
                      ) : (
                        <TechIcon name={skillName} className="w-6 h-6 opacity-40" />
                      )}
                    </div>
                    <div className="flex gap-2 w-full max-w-sm">
                      <input
                        value={skillLogo}
                        onChange={(e) => setSkillLogo(e.target.value)}
                        className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                        placeholder="https://..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setMediaTarget("skillLogo");
                          setIsMediaPickerOpen(true);
                        }}
                        className="px-4 bg-secondary text-secondary-foreground rounded-xl text-sm font-bold shadow-sm flex items-center shrink-0"
                      >
                        <ImageIcon className="w-4 h-4 mr-2" /> Browse
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground h-11 px-6 font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Skill
                </button>
              </div>
            </form>
          )}

          {skills.length === 0 && !isSkillFormOpen ? (
            <div className="p-12 border border-dashed rounded-3xl text-center text-muted-foreground bg-muted/20">
              No skills found. Create one!
            </div>
          ) : (
            <div className="space-y-8">
              {categories.map((cat) => {
                const catSkills = skills.filter((s) => s.categoryId === cat.id);
                if (catSkills.length === 0) return null;

                return (
                  <div key={cat.id} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary" />
                        {cat.name}
                        <span className="text-xs font-medium text-muted-foreground">
                          ({catSkills.length})
                        </span>
                      </h3>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                      {catSkills.map((skill, idx) => {
                        const isDragTarget =
                          dragOverSkillId === skill.id &&
                          draggedSkill?.categoryId === cat.id &&
                          draggedSkill?.id !== skill.id;

                        return (
                          <div
                            key={skill.id}
                            draggable
                            onDragStart={() =>
                              setDraggedSkill({ id: skill.id, categoryId: cat.id })
                            }
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (
                                draggedSkill &&
                                draggedSkill.categoryId === cat.id &&
                                draggedSkill.id !== skill.id
                              ) {
                                setDragOverSkillId(skill.id);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverSkillId === skill.id) setDragOverSkillId(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragOverSkillId(null);
                              if (
                                draggedSkill &&
                                draggedSkill.categoryId === cat.id &&
                                draggedSkill.id !== skill.id
                              ) {
                                handleMoveSkillToIndex(cat.id, draggedSkill.id, idx);
                              }
                              setDraggedSkill(null);
                            }}
                            onDragEnd={() => {
                              setDraggedSkill(null);
                              setDragOverSkillId(null);
                            }}
                            className={`p-3 border rounded-2xl bg-card shadow-sm hover:shadow-md transition-all group flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing ${
                              isDragTarget
                                ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                                : "border-border/50"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 overflow-hidden min-w-0">
                              <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 transition-colors" />

                              {/* Direct position selector (#1, #2, #3...) */}
                              <select
                                aria-label={`Position for ${skill.name} in ${cat.name}`}
                                title="Select position in category"
                                value={idx}
                                onChange={(e) =>
                                  handleMoveSkillToIndex(
                                    cat.id,
                                    skill.id,
                                    Number(e.target.value)
                                  )
                                }
                                onClick={(e) => e.stopPropagation()}
                                className="h-6 px-1.5 rounded-md text-[11px] font-bold bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/60 shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30"
                              >
                                {catSkills.map((_, posIdx) => (
                                  <option key={posIdx} value={posIdx}>
                                    #{posIdx + 1}
                                  </option>
                                ))}
                              </select>

                              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-border/50 overflow-hidden relative">
                                {skill.logoUrl ? (
                                  <Image
                                    src={skill.logoUrl}
                                    fill
                                    className="object-contain p-1"
                                    alt={skill.name}
                                    unoptimized
                                  />
                                ) : (
                                  <TechIcon
                                    name={skill.name}
                                    className="w-5 h-5 text-foreground"
                                  />
                                )}
                              </div>
                              <div className="truncate min-w-0">
                                <p className="font-bold text-sm truncate">{skill.name}</p>
                                {skill.description && (
                                  <p className="text-xs text-muted-foreground truncate">
                                    {skill.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveSkillToIndex(cat.id, skill.id, idx - 1)}
                                title="Move earlier"
                                className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-25 disabled:pointer-events-none transition-colors"
                              >
                                <ChevronLeft size={14} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === catSkills.length - 1}
                                onClick={() => handleMoveSkillToIndex(cat.id, skill.id, idx + 1)}
                                title="Move later"
                                className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-25 disabled:pointer-events-none transition-colors"
                              >
                                <ChevronRight size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => openSkillForm(skill)}
                                title="Edit skill"
                                className="p-1 text-muted-foreground hover:text-primary transition-colors"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSkill(skill.id)}
                                title="Delete skill"
                                className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Shared Media Picker */}
      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          if (mediaTarget === "categoryImage") setCategoryImage(url);
          if (mediaTarget === "skillLogo") setSkillLogo(url);
          setIsMediaPickerOpen(false);
        }}
        confirmLabel="Select Image"
      />
    </div>
  );
}