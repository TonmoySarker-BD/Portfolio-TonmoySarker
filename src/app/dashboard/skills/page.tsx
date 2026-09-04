"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, X, Loader2, Edit, ImageIcon, Save } from "lucide-react";
import { toast } from "sonner";
import { 
  getSkillCategories, createSkillCategory, deleteSkillCategory, updateSkillCategory,
  getSkills, createSkill, deleteSkill, updateSkill 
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
  const [activeTab, setActiveTab] = useState<"categories" | "skills">("categories");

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
    return () => { mounted = false; };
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
    
    const payload = {
      name: categoryName,
      description: categoryDesc,
      image: categoryImage,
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

  /* ─────────────────────────────────────────────────────────
     SKILL HANDLERS
  ───────────────────────────────────────────────────────── */
  const openSkillForm = (skill?: Skill) => {
    if (skill) {
      setEditingSkillId(skill.id);
      setSkillName(skill.name);
      setSkillDesc(skill.description || "");
      setSkillLogo(skill.logoUrl || "");
      setSkillCategoryId(skill.categoryId);
      setSkillProficiency(skill.proficiency ?? 85);
    } else {
      setEditingSkillId(null);
      setSkillName("");
      setSkillDesc("");
      setSkillLogo("");
      setSkillCategoryId(categories[0]?.id || "");
      setSkillProficiency(85);
    }
    setIsSkillFormOpen(true);
  };

  const handleSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim() || !skillCategoryId) return;
    setIsSubmitting(true);

    const payload = {
      name: skillName,
      description: skillDesc,
      logoUrl: skillLogo,
      categoryId: skillCategoryId,
      proficiency: Number(skillProficiency),
    };

    const res = editingSkillId
      ? await updateSkill(editingSkillId, payload)
      : await createSkill(payload);

    if (res.success) {
      toast.success(editingSkillId ? "Skill updated" : "Skill added");
      setIsSkillFormOpen(false);
      refreshData();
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

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-6xl mx-auto">
      
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Skills Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage skill categories and individual skills.</p>
        </div>
        
        {/* Tabs */}
        <div className="flex bg-muted p-1 rounded-xl w-fit">
          <button 
            onClick={() => setActiveTab("categories")}
            className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === "categories" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            Categories
          </button>
          <button 
            onClick={() => setActiveTab("skills")}
            className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === "skills" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            Skills
          </button>
        </div>
      </div>

      {/* ════════════ CATEGORIES TAB ════════════ */}
      {activeTab === "categories" && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Skill Categories</h2>
            <button
              onClick={() => openCategoryForm()}
              className="inline-flex items-center rounded-xl bg-primary text-primary-foreground h-10 px-4 text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </button>
          </div>

          {isCategoryFormOpen && (
            <form onSubmit={handleCategorySubmit} className="p-6 border border-border/60 rounded-2xl bg-card shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-lg font-bold">{editingCategoryId ? "Edit Category" : "New Category"}</h3>
                <button type="button" onClick={() => setIsCategoryFormOpen(false)} className="p-1.5 hover:bg-muted rounded-md text-muted-foreground"><X className="w-4 h-4"/></button>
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
                        <Image src={categoryImage} fill className="object-cover" alt="Category" unoptimized />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl border bg-muted flex items-center justify-center shrink-0">
                        <ImageIcon className="w-6 h-6 text-muted-foreground/40" />
                      </div>
                    )}
                    <div className="flex gap-2 w-full max-w-sm">
                      <input value={categoryImage} onChange={(e) => setCategoryImage(e.target.value)} className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" placeholder="https://..." />
                      <button type="button" onClick={() => { setMediaTarget("categoryImage"); setIsMediaPickerOpen(true); }} className="px-4 bg-secondary text-secondary-foreground rounded-xl text-sm font-bold shadow-sm flex items-center shrink-0">
                        <ImageIcon className="w-4 h-4 mr-2" /> Browse
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button disabled={isSubmitting} type="submit" className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground h-11 px-6 font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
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
              {categories.map((cat) => (
                <div key={cat.id} className="p-5 border border-border/60 rounded-2xl bg-card shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      {cat.image ? (
                        <div className="w-12 h-12 rounded-xl relative overflow-hidden bg-muted shadow-sm">
                          <Image src={cat.image} fill className="object-cover" alt={cat.name} unoptimized />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shadow-sm">
                          {cat.name.charAt(0)}
                        </div>
                      )}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openCategoryForm(cat)} className="p-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors"><Edit size={14}/></button>
                        <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-destructive hover:text-destructive-foreground transition-colors"><Trash2 size={14}/></button>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{cat.name}</h3>
                      {cat.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{cat.description}</p>}
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-border/50 text-xs text-muted-foreground font-medium">
                    {skills.filter(s => s.categoryId === cat.id).length} Skills attached
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ════════════ SKILLS TAB ════════════ */}
      {activeTab === "skills" && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">All Skills</h2>
            <button
              onClick={() => {
                if (categories.length === 0) {
                  toast.error("Please create a category first!");
                  setActiveTab("categories");
                  return;
                }
                openSkillForm()
              }}
              className="inline-flex items-center rounded-xl bg-primary text-primary-foreground h-10 px-4 text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Skill
            </button>
          </div>

          {isSkillFormOpen && (
            <form onSubmit={handleSkillSubmit} className="p-6 border border-border/60 rounded-2xl bg-card shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-lg font-bold">{editingSkillId ? "Edit Skill" : "New Skill"}</h3>
                <button type="button" onClick={() => setIsSkillFormOpen(false)} className="p-1.5 hover:bg-muted rounded-md text-muted-foreground"><X className="w-4 h-4"/></button>
              </div>
              
              <div className="grid gap-5 sm:grid-cols-2">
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
                    onChange={(e) => setSkillCategoryId(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                    required
                  >
                    <option value="" disabled>Select a category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-semibold">Description (Optional)</label>
                  <input
                    value={skillDesc}
                    onChange={(e) => setSkillDesc(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-semibold">Skill Logo (Optional URL or Picker)</label>
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 rounded-xl border bg-muted flex items-center justify-center shrink-0 shadow-sm overflow-hidden relative">
                      {skillLogo ? (
                        <Image src={skillLogo} fill className="object-contain p-1" alt="Logo" unoptimized />
                      ) : (
                        <TechIcon name={skillName} className="w-6 h-6 opacity-40" />
                      )}
                    </div>
                    <div className="flex gap-2 w-full max-w-sm">
                      <input value={skillLogo} onChange={(e) => setSkillLogo(e.target.value)} className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" placeholder="https://..." />
                      <button type="button" onClick={() => { setMediaTarget("skillLogo"); setIsMediaPickerOpen(true); }} className="px-4 bg-secondary text-secondary-foreground rounded-xl text-sm font-bold shadow-sm flex items-center shrink-0">
                        <ImageIcon className="w-4 h-4 mr-2" /> Browse
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button disabled={isSubmitting} type="submit" className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground h-11 px-6 font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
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
                const catSkills = skills.filter(s => s.categoryId === cat.id);
                if (catSkills.length === 0) return null;
                
                return (
                  <div key={cat.id} className="space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      {cat.name}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                      {catSkills.map(skill => (
                        <div key={skill.id} className="p-3 border border-border/50 rounded-2xl bg-card shadow-sm hover:shadow-md transition-all group flex items-center justify-between">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-border/50 overflow-hidden relative">
                              {skill.logoUrl ? (
                                <Image src={skill.logoUrl} fill className="object-contain p-1" alt={skill.name} unoptimized />
                              ) : (
                                <TechIcon name={skill.name} className="w-5 h-5 text-foreground" />
                              )}
                            </div>
                            <div className="truncate">
                              <p className="font-bold text-sm truncate">{skill.name}</p>
                              {skill.description && <p className="text-xs text-muted-foreground truncate">{skill.description}</p>}
                            </div>
                          </div>
                          
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                            <button onClick={() => openSkillForm(skill)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors"><Edit size={14}/></button>
                            <button onClick={() => handleDeleteSkill(skill.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={14}/></button>
                          </div>
                        </div>
                      ))}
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