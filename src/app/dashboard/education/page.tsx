"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Plus,
  X,
  Loader2,
  ImageIcon,
  GraduationCap,
  Award,
  BookOpen,
  Save,
  Calendar,
  Building2,
} from "lucide-react";
import { toast } from "sonner";
import {
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  reorderEducation,
} from "@/actions/education";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import {
  EducationList,
  EducationListSkeleton,
} from "@/components/public/education-list";
import { Drawer } from "@/components/ui/drawer";
import type { Education } from "@/types";

const PROGRAM_TYPE_PRESETS = [
  "4-Year BSc in Engineering",
  "4-Year Engineering Diploma",
  "MSc in Computer Science",
  "Higher Secondary Certificate",
];

const INPUT_CLASS =
  "flex h-11 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all";

export default function EducationPage() {
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Form state
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [logoUrl, setLogoUrl] = useState("");
  const [institution, setInstitution] = useState("");
  const [degree, setDegree] = useState("");
  const [field, setField] = useState("");
  const [location, setLocation] = useState("");
  const [programType, setProgramType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState("");
  const [coursework, setCoursework] = useState<string[]>([]);
  const [courseInput, setCourseInput] = useState("");

  const loadEducation = async () => {
    const res = await getEducation();
    if (res.success && res.data) {
      setEducationList(res.data);
    } else if (res.error) {
      toast.error(res.error);
    }
  };

  useEffect(() => {
    let mounted = true;
    getEducation().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          setEducationList(res.data);
        } else if (res.error) {
          toast.error(res.error);
        }
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setSortOrder(educationList.length + 1);
    setLogoUrl("");
    setInstitution("");
    setDegree("");
    setField("");
    setLocation("");
    setProgramType("");
    setStartDate("");
    setEndDate("");
    setIsCurrent(false);
    setDescription("");
    setCoursework([]);
    setCourseInput("");
    setIsFormOpen(true);
  };

  const openEditForm = (edu: Education, idx: number) => {
    setEditingId(edu.id);
    setSortOrder(edu.sortOrder ?? idx + 1);
    setLogoUrl(edu.logoUrl || "");
    setInstitution(edu.institution || "");
    setDegree(edu.degree || "");
    setField(edu.field || "");
    setLocation(edu.location || "");
    setProgramType(edu.programType || "");
    setStartDate(edu.startDate || "");
    setEndDate(edu.endDate || "");
    setIsCurrent(Boolean(edu.startDate && !edu.endDate));
    setDescription(edu.description || "");
    setCoursework(Array.isArray(edu.coursework) ? edu.coursework : []);
    setCourseInput("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  const addCourseworkItems = () => {
    const raw = courseInput.trim();
    if (!raw) return;
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setCoursework((prev) => {
      const existingLower = new Set(prev.map((c) => c.toLowerCase()));
      const additions = parts.filter(
        (p) => !existingLower.has(p.toLowerCase()),
      );
      return [...prev, ...additions];
    });
    setCourseInput("");
  };

  const removeCourseworkItem = (course: string) => {
    setCoursework((prev) => prev.filter((c) => c !== course));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !degree.trim()) return;

    setIsSubmitting(true);
    const payload = {
      institution: institution.trim(),
      degree: degree.trim(),
      field: field.trim() || null,
      startDate: startDate.trim() || null,
      endDate: isCurrent ? null : endDate.trim() || null,
      description: description.trim() || null,
      logoUrl: logoUrl.trim() || "",
      location: location.trim() || null,
      programType: programType.trim() || null,
      coursework,
      sortOrder: editingId
        ? Math.max(1, Number(sortOrder) || 1)
        : educationList.length + 1,
    };

    try {
      const res = editingId
        ? await updateEducation(editingId, payload)
        : await createEducation(payload);

      if (res.success) {
        toast.success(
          editingId
            ? "Education updated successfully"
            : "Education added successfully",
        );
        closeForm();
        await loadEducation();
      } else {
        toast.error(res.error || "Failed to save education");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save education",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this education entry?"))
      return;

    const previous = educationList;
    setEducationList((current) => current.filter((s) => s.id !== id));

    const res = await deleteEducation(id);
    if (!res.success) {
      setEducationList(previous);
      toast.error(res.error || "Failed to delete education");
    } else {
      toast.success("Education deleted successfully");
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= educationList.length) return;

    const previous = educationList;
    const reordered = [...educationList];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const withNewOrder = reordered.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));

    setEducationList(withNewOrder);

    const res = await reorderEducation(
      withNewOrder.map((item) => ({
        id: item.id,
        sortOrder: item.sortOrder ?? 1,
      })),
    );

    if (!res.success) {
      setEducationList(previous);
      toast.error(res.error || "Failed to reorder education");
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
          form="education-form"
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
              : "Add Education"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Education &amp; Qualifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage degrees, institution logos, credentials, coursework, and
            display order.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Education
        </button>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#06070b] p-6 sm:p-10 shadow-lg">
          <EducationListSkeleton count={2} />
        </div>
      ) : educationList.length === 0 ? (
        <div className="p-12 text-center border border-dashed rounded-3xl text-muted-foreground bg-muted/20">
          No education entries found. Click &quot;Add Education&quot; to create
          one.
        </div>
      ) : (
        <EducationList
          educationList={educationList}
          onEdit={openEditForm}
          onDelete={handleDelete}
          onMove={handleMove}
        />
      )}

      {/* Right-side Add / Edit Education Drawer */}
      <Drawer
        isOpen={isFormOpen}
        onClose={() => {
          if (!isMediaPickerOpen) closeForm();
        }}
        title={editingId ? "Edit Education" : "Add Education"}
        description={
          editingId
            ? "Update institution details, timeline, and coursework."
            : "Add an academic degree or qualification to your portfolio."
        }
        width="md:w-[640px]"
        footer={drawerFooter}
      >
        <form
          id="education-form"
          onSubmit={handleSubmit}
          className="px-8 py-6 space-y-6"
        >
          {/* Section 1: Institution & Branding */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Building2 className="w-3.5 h-3.5 text-primary" />
              <span>Institution &amp; Branding</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Institution Logo
              </label>
              <div className="flex items-center gap-3.5">
                <div className="relative w-16 h-16 rounded-2xl border border-slate-200 dark:border-border bg-white dark:bg-background overflow-hidden flex items-center justify-center shrink-0">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt="Institution logo"
                      fill
                      unoptimized
                      className="object-contain p-1.5"
                    />
                  ) : (
                    <GraduationCap className="w-7 h-7 text-muted-foreground/40" />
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
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => setLogoUrl("")}
                        className="px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Or paste image URL (https://...)"
                    className="flex h-9 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3 py-1 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Institution *
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. Pundra University (PUB)"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bogura, Bangladesh"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Degree & Program */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Award className="w-3.5 h-3.5 text-primary" />
              <span>Degree &amp; Program</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Degree *
                </label>
                <input
                  type="text"
                  required
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="e.g. BSc in Engineering"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Field of Study
                </label>
                <input
                  type="text"
                  value={field}
                  onChange={(e) => setField(e.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Program / Credential Badge
              </label>
              <input
                type="text"
                list="program-type-presets"
                value={programType}
                onChange={(e) => setProgramType(e.target.value)}
                placeholder="e.g. 4-Year BSc in Engineering"
                className={INPUT_CLASS}
              />
              <datalist id="program-type-presets">
                {PROGRAM_TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Section 3: Duration */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>Study Timeline</span>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isCurrent}
                  onChange={(e) => setIsCurrent(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/30"
                />
                Currently Studying (Present)
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Start Date
                </label>
                <input
                  type="text"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  placeholder="e.g. January, 2027"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  End Date
                </label>
                {isCurrent ? (
                  <div className="h-11 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3.5 flex items-center gap-2 text-sm font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Present (Currently Enrolled)
                  </div>
                ) : (
                  <input
                    type="text"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    placeholder="e.g. 2023 (or check Present)"
                    className={INPUT_CLASS}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Section 4: Overview & Coursework */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <BookOpen className="w-3.5 h-3.5 text-primary" />
              <span>Overview &amp; Coursework</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Description (optional)
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Program overview, achievements, focus areas..."
                className="flex min-h-24 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Key Coursework &amp; Engineering Disciplines
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={courseInput}
                  onChange={(e) => setCourseInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCourseworkItems();
                    }
                  }}
                  placeholder="Add subjects (comma-separated, press Enter)"
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={addCourseworkItems}
                  className="px-4 h-11 text-sm rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background hover:bg-slate-50 dark:hover:bg-muted font-semibold shrink-0 transition-colors"
                >
                  Add
                </button>
              </div>

              {coursework.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {coursework.map((course) => (
                    <span
                      key={course}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-background border border-slate-200 dark:border-border shadow-2xs"
                    >
                      {course}
                      <button
                        type="button"
                        onClick={() => removeCourseworkItem(course)}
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
                  No coursework added yet. Type a discipline above and press
                  Enter.
                </div>
              )}
            </div>
          </div>

          {/* Edit-only Display Index */}
          {editingId && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Display Index
                </p>
                <p className="text-xs text-muted-foreground">
                  Controls serialization order on the portfolio.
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
        onSelect={(url) => setLogoUrl(url)}
        accept="image"
        uploadFolder="photos"
        confirmLabel="Use Logo"
      />
    </div>
  );
}
