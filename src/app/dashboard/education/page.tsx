"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Plus,
  Trash2,
  X,
  Loader2,
  Pencil,
  ArrowUp,
  ArrowDown,
  ImageIcon,
  GraduationCap,
  MapPin,
  Award,
  BookOpen,
  Save,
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
import type { Education } from "@/types";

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
      const additions = parts.filter((p) => !existingLower.has(p.toLowerCase()));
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
      endDate: endDate.trim() || null,
      description: description.trim() || null,
      logoUrl: logoUrl.trim() || "",
      location: location.trim() || null,
      programType: programType.trim() || null,
      coursework,
      sortOrder: Math.max(1, Number(sortOrder) || 1),
    };

    try {
      const res = editingId
        ? await updateEducation(editingId, payload)
        : await createEducation(payload);

      if (res.success) {
        toast.success(
          editingId ? "Education updated successfully" : "Education added successfully"
        );
        closeForm();
        await loadEducation();
      } else {
        toast.error(res.error || "Failed to save education");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save education");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this education entry?")) return;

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
      }))
    );

    if (!res.success) {
      setEducationList(previous);
      toast.error(res.error || "Failed to reorder education");
    } else {
      toast.success("Display order updated");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Education</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage degrees, institution logos, credentials, coursework, and display order.
          </p>
        </div>
        <button
          onClick={() => (isFormOpen ? closeForm() : openAddForm())}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm"
        >
          {isFormOpen ? (
            <>
              <X className="w-4 h-4 mr-2" />
              Close Form
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              Add Education
            </>
          )}
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="p-6 border rounded-xl bg-card space-y-5 max-w-3xl shadow-sm"
        >
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="text-lg font-semibold">
              {editingId ? "Edit Education" : "Add Education"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Index + Logo row */}
          <div className="grid gap-4 sm:grid-cols-3 items-start">
            <div className="space-y-1">
              <label className="text-sm font-medium">Display Index</label>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(Math.max(1, Number(e.target.value) || 1))}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Lower index appears first on the portfolio.
              </p>
            </div>

            <div className="sm:col-span-2 space-y-2">
              <label className="text-sm font-medium">Institution Logo</label>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative w-12 h-12 rounded-xl border bg-muted/40 overflow-hidden flex items-center justify-center shrink-0">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt="Institution logo"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <GraduationCap className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border hover:bg-accent transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Choose from Media
                </button>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl("")}
                    className="px-2.5 py-2 text-xs text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://files.tonmoysarker.com/photos/..."
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Institution *</label>
              <input
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. Pundra University (PUB)"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bogura, Bangladesh"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Degree *</label>
              <input
                type="text"
                required
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g. BSc in Engineering"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Field of Study</label>
              <input
                type="text"
                value={field}
                onChange={(e) => setField(e.target.value)}
                placeholder="e.g. Computer Science and Engineering"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Program / Credential Badge</label>
              <input
                type="text"
                value={programType}
                onChange={(e) => setProgramType(e.target.value)}
                placeholder="e.g. 4-Year BSc in Engineering"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Start Date</label>
              <input
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="e.g. January, 2027"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">End Date</label>
              <input
                type="text"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="Leave blank for Present"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Description (optional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Program overview, achievements, focus areas..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>

          {/* Key Coursework & Engineering Disciplines */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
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
                placeholder="Add course (comma-separated supported, press Enter)"
                className="flex h-10 flex-1 rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addCourseworkItems}
                className="px-4 py-2 text-sm border rounded-md hover:bg-accent font-medium"
              >
                Add
              </button>
            </div>
            {coursework.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {coursework.map((course) => (
                  <span
                    key={course}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-muted border"
                  >
                    {course}
                    <button
                      type="button"
                      onClick={() => removeCourseworkItem(course)}
                      className="text-muted-foreground hover:text-destructive"
                      title="Remove"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 text-sm border rounded-md hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-2"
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
        </form>
      )}

      <div className="grid gap-4">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground border rounded-lg">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading education entries...
          </div>
        ) : educationList.length === 0 ? (
          <div className="p-8 text-center border rounded-lg text-muted-foreground">
            No education entries found. Click &quot;Add Education&quot; to create one.
          </div>
        ) : (
          educationList.map((edu, index) => {
            const courses = Array.isArray(edu.coursework)
              ? edu.coursework.filter(Boolean)
              : [];

            return (
              <div
                key={edu.id}
                className="p-5 border rounded-xl flex flex-col sm:flex-row justify-between items-start gap-4 bg-card text-card-foreground hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-bold">
                      #{edu.sortOrder ?? index + 1}
                    </span>
                    <div className="relative w-12 h-12 rounded-xl border bg-muted/30 overflow-hidden flex items-center justify-center">
                      {edu.logoUrl ? (
                        <Image
                          src={edu.logoUrl}
                          alt={edu.institution}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <GraduationCap className="w-5 h-5 text-primary" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <h3 className="font-semibold text-lg leading-snug">
                      {edu.degree}
                      {edu.field ? (
                        <span className="text-primary"> in {edu.field}</span>
                      ) : null}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground text-sm">
                        {edu.institution}
                      </span>
                      {edu.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-primary" />
                          {edu.location}
                        </span>
                      )}
                      {edu.programType && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <Award className="w-3 h-3" />
                          {edu.programType}
                        </span>
                      )}
                      {(edu.startDate || edu.endDate) && (
                        <span>
                          • {edu.startDate || "N/A"} – {edu.endDate || "Present"}
                        </span>
                      )}
                    </div>

                    {edu.description && (
                      <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                        {edu.description}
                      </p>
                    )}

                    {courses.length > 0 && (
                      <div className="pt-2 flex flex-wrap items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-primary mr-1" />
                        {courses.map((course) => (
                          <span
                            key={course}
                            className="px-2 py-0.5 rounded-md text-xs bg-muted border"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 self-end sm:self-start">
                  <button
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMove(index, 1)}
                    disabled={index === educationList.length - 1}
                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEditForm(edu, index)}
                    className="p-2 text-primary hover:bg-primary/10 rounded-md transition-colors"
                    title="Edit education"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(edu.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                    title="Delete education"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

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
