"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Plus,
  X,
  Loader2,
  ImageIcon,
  Save,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Check,
  Briefcase,
  Calendar,
  FileText,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import {
  getExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
} from "@/actions/experience";
import { getSkills, getSkillCategories } from "@/actions/skills";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";
import { RichTextEditor } from "@/components/dashboard/rich-text-editor";
import {
  ExperienceList,
  ExperienceListSkeleton,
} from "@/components/public/experience-list";
import { TechIcon } from "@/components/public/tech-icons";
import { Drawer } from "@/components/ui/drawer";
import type { Experience, Skill, SkillCategory, WorkType } from "@/types";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => String(CURRENT_YEAR + 1 - i));

const WORK_TYPES: WorkType[] = ["Onsite", "Remote", "Hybrid", "Contractual"];

const EMPLOYMENT_PRESETS = [
  "Full-Time",
  "Part-Time",
  "Contract",
  "Freelance",
  "Internship",
];

const INPUT_CLASS =
  "flex h-11 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all";

function parseMonthYear(raw?: string | null): { month: string; year: string } {
  if (!raw) return { month: "Jan", year: String(CURRENT_YEAR) };
  const trimmed = raw.trim();
  const parts = trimmed.split(/[\s,/-]+/);
  if (parts.length >= 2) {
    const mCandidate =
      MONTHS.find(
        (m) => m.toLowerCase() === parts[0].slice(0, 3).toLowerCase()
      ) || "Jan";
    const yCandidate = /^\d{4}$/.test(parts[1]) ? parts[1] : String(CURRENT_YEAR);
    return { month: mCandidate, year: yCandidate };
  }
  if (/^\d{4}$/.test(trimmed)) {
    return { month: "Jan", year: trimmed };
  }
  return { month: "Jan", year: String(CURRENT_YEAR) };
}

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Form fields
  const [serialNo, setSerialNo] = useState<number>(1);
  const [logoUrl, setLogoUrl] = useState("");
  const [company, setCompany] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [companyUrl, setCompanyUrl] = useState("");
  const [location, setLocation] = useState("");
  const [workType, setWorkType] = useState<WorkType>("Onsite");

  const [startMonth, setStartMonth] = useState("Jan");
  const [startYear, setStartYear] = useState(String(CURRENT_YEAR));

  const [endMonth, setEndMonth] = useState("Dec");
  const [endYear, setEndYear] = useState(String(CURRENT_YEAR));
  const [isCurrent, setIsCurrent] = useState(false);

  const [role, setRole] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState("");

  // Drag state for ordering selected stack
  const [draggedStackIdx, setDraggedStackIdx] = useState<number | null>(null);
  const [dragOverStackIdx, setDragOverStackIdx] = useState<number | null>(null);

  const loadAll = async () => {
    const [expRes, skillsRes, catRes] = await Promise.all([
      getExperiences(),
      getSkills(),
      getSkillCategories(),
    ]);
    if (expRes.success && expRes.data) setExperiences(expRes.data);
    if (skillsRes.success && skillsRes.data) setAllSkills(skillsRes.data);
    if (catRes.success && catRes.data) setCategories(catRes.data);
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([getExperiences(), getSkills(), getSkillCategories()]).then(
      ([expRes, skillsRes, catRes]) => {
        if (mounted) {
          if (expRes.success && expRes.data) setExperiences(expRes.data);
          if (skillsRes.success && skillsRes.data) setAllSkills(skillsRes.data);
          if (catRes.success && catRes.data) setCategories(catRes.data);
          setLoading(false);
        }
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setSerialNo(experiences.length + 1);
    setLogoUrl("");
    setCompany("");
    setEmploymentType("Full-Time");
    setCompanyUrl("");
    setLocation("");
    setWorkType("Onsite");
    setStartMonth("Jan");
    setStartYear(String(CURRENT_YEAR));
    setEndMonth("Dec");
    setEndYear(String(CURRENT_YEAR));
    setIsCurrent(true);
    setRole("");
    setDescription("");
    setTechStack([]);
    setCustomSkillInput("");
    setIsFormOpen(true);
  };

  const openEditForm = (exp: Experience) => {
    setEditingId(exp.id);
    const idx = experiences.findIndex((e) => e.id === exp.id);
    setSerialNo(exp.sortOrder || (idx !== -1 ? idx + 1 : 1));
    setLogoUrl(exp.logoUrl || "");
    setCompany(exp.company || "");
    setEmploymentType(exp.employmentType || "Full-Time");
    setCompanyUrl(exp.companyUrl || "");
    setLocation(exp.location || "");
    setWorkType((exp.workType as WorkType) || "Onsite");

    const parsedStart = parseMonthYear(exp.startDate);
    setStartMonth(parsedStart.month);
    setStartYear(parsedStart.year);

    if (exp.isCurrent || !exp.endDate || exp.endDate.toLowerCase() === "present") {
      setIsCurrent(true);
      setEndMonth("Dec");
      setEndYear(String(CURRENT_YEAR));
    } else {
      setIsCurrent(false);
      const parsedEnd = parseMonthYear(exp.endDate);
      setEndMonth(parsedEnd.month);
      setEndYear(parsedEnd.year);
    }

    setRole(exp.role || "");
    setDescription(exp.description || "");
    setTechStack(Array.isArray(exp.techStack) ? [...exp.techStack] : []);
    setCustomSkillInput("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  /* ─────────────────────────────────────────────────────────
     STACK SELECTION & ORDERING HANDLERS
  ───────────────────────────────────────────────────────── */
  const toggleSkillInStack = (skillName: string) => {
    setTechStack((prev) =>
      prev.includes(skillName)
        ? prev.filter((s) => s !== skillName)
        : [...prev, skillName]
    );
  };

  const addCustomSkillToStack = () => {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    if (!techStack.includes(trimmed)) {
      setTechStack((prev) => [...prev, trimmed]);
    }
    setCustomSkillInput("");
  };

  const moveStackItemToIndex = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    if (toIndex < 0 || toIndex >= techStack.length) return;
    setTechStack((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
  };

  /* ─────────────────────────────────────────────────────────
     SUBMIT & DELETE HANDLERS
  ───────────────────────────────────────────────────────── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      toast.error("Company name and Professional Title are required");
      return;
    }

    setIsSubmitting(true);
    const formattedStart = `${startMonth} ${startYear}`;
    const formattedEnd = isCurrent ? null : `${endMonth} ${endYear}`;

    const payload = {
      company: company.trim(),
      role: role.trim(),
      description: description.trim() || null,
      startDate: formattedStart,
      endDate: formattedEnd,
      isCurrent,
      logoUrl: logoUrl.trim() || "",
      sortOrder: editingId
        ? Math.max(1, Number(serialNo) || 1)
        : experiences.length + 1,
      employmentType: employmentType.trim() || "Full-Time Employment",
      companyUrl: companyUrl.trim() || "",
      location: location.trim() || "",
      workType,
      techStack,
    };

    try {
      const res = editingId
        ? await updateExperience(editingId, payload)
        : await createExperience(payload);

      if (res.success) {
        toast.success(
          editingId
            ? "Experience updated successfully"
            : "Experience added successfully"
        );
        closeForm();
        await loadAll();
      } else {
        toast.error(res.error || "Failed to save experience");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save experience");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this experience?")) return;

    const previous = experiences;
    setExperiences((current) => current.filter((s) => s.id !== id));

    const res = await deleteExperience(id);
    if (!res.success) {
      setExperiences(previous);
      toast.error(res.error || "Failed to delete experience");
    } else {
      toast.success("Experience deleted successfully");
      await loadAll();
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
          form="experience-form"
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
              ? "Update Experience"
              : "Save Experience"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4 space-y-8 mx-auto">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">
            Work Experience
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your career history, HTML responsibilities, and ordered tech stack.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-lg shadow-primary/20 hover:-translate-y-0.5 w-fit"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Experience
        </button>
      </div>

      {/* ── EXPERIENCE LIST (SAME DESIGN AS PUBLIC FRONTEND SECTION) ── */}
      {loading ? (
        <div className="rounded-3xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#06070b] p-6 sm:p-10 shadow-lg">
          <ExperienceListSkeleton count={2} />
        </div>
      ) : experiences.length === 0 ? (
        <div className="p-12 text-center border border-dashed rounded-3xl text-muted-foreground bg-muted/20">
          No experience entries found. Click &quot;Add Experience&quot; to create one.
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#06070b] p-6 sm:p-10 shadow-lg">
          <ExperienceList
            experiences={experiences}
            allSkills={allSkills}
            onEdit={openEditForm}
            onDelete={handleDelete}
          />
        </div>
      )}

      {/* ── RIGHT-SIDE ADD / EDIT EXPERIENCE DRAWER ── */}
      <Drawer
        isOpen={isFormOpen}
        onClose={() => {
          if (!isMediaPickerOpen) closeForm();
        }}
        title={editingId ? "Edit Work Experience" : "Add Work Experience"}
        description={
          editingId
            ? "Update role details, period, responsibilities, and ordered tech stack."
            : "Add a new role with responsibilities and ordered tech stack."
        }
        width="md:w-[740px]"
        footer={drawerFooter}
      >
        <form
          id="experience-form"
          onSubmit={handleSubmit}
          className="px-8 py-6 space-y-6"
        >
          {/* Section 1: Role & Company */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Briefcase className="w-3.5 h-3.5 text-primary" />
              <span>Role &amp; Company</span>
            </div>

            {/* Company Logo */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Company Logo (Optional)
              </label>
              <div className="flex items-center gap-3.5">
                <div className="relative w-16 h-16 rounded-2xl border border-slate-200 dark:border-border bg-white dark:bg-background overflow-hidden flex items-center justify-center shrink-0">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt="Company Logo"
                      fill
                      className="object-contain p-1.5"
                      unoptimized
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-muted-foreground/40" />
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
                    placeholder="Or paste logo URL (https://...)"
                    className="flex h-9 w-full rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3 py-1 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Professional Title *
                </label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Software Programmer"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Cansoft Technology"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Employment Type
                </label>
                <input
                  list="employment-type-presets"
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  placeholder="e.g. Full-Time"
                  className={INPUT_CLASS}
                />
                <datalist id="employment-type-presets">
                  {EMPLOYMENT_PRESETS.map((preset) => (
                    <option key={preset} value={preset} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Work Type
                </label>
                <select
                  value={workType}
                  onChange={(e) => setWorkType(e.target.value as WorkType)}
                  className={INPUT_CLASS}
                >
                  {WORK_TYPES.map((wt) => (
                    <option key={wt} value={wt}>
                      {wt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Company Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bogura, Bangladesh"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Company URL (Optional)
                </label>
                <input
                  type="url"
                  value={companyUrl}
                  onChange={(e) => setCompanyUrl(e.target.value)}
                  placeholder="https://company.com"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Employment Period */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>Employment Period</span>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isCurrent}
                  onChange={(e) => setIsCurrent(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/30"
                />
                Currently Working Here (Present)
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Start Date (Month &amp; Year)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={startMonth}
                    onChange={(e) => setStartMonth(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    value={startYear}
                    onChange={(e) => setStartYear(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  End Date
                </label>
                {isCurrent ? (
                  <div className="h-11 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3.5 flex items-center gap-2 text-sm font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Present (Active Role)
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={endMonth}
                      onChange={(e) => setEndMonth(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <select
                      value={endYear}
                      onChange={(e) => setEndYear(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Description & Responsibilities */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <FileText className="w-3.5 h-3.5 text-primary" />
              <span>Description &amp; Responsibilities</span>
            </div>
            <RichTextEditor
              value={description}
              onChange={setDescription}
              placeholder="Write your responsibilities and achievements (select text to Bold, Italic, or create a Bullet List)..."
            />
          </div>

          {/* Section 4: Tech Stack & Skills */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-5 space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Layers className="w-3.5 h-3.5 text-primary" />
                <span>Tech Stack &amp; Skills</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Click skills below to toggle them in this experience, then drag or use #1, #2 / arrows to set their exact display order.
              </p>
            </div>

            {/* Selected & Ordered Stack */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Selected Stack Order ({techStack.length})
              </label>

              {techStack.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-border text-xs text-muted-foreground text-center bg-white/60 dark:bg-background/40">
                  No skills selected yet. Click skills from the library below to add them.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, idx) => {
                    const isDragOver =
                      dragOverStackIdx === idx && draggedStackIdx !== idx;
                    return (
                      <div
                        key={tech}
                        draggable
                        onDragStart={() => setDraggedStackIdx(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (draggedStackIdx !== null && draggedStackIdx !== idx) {
                            setDragOverStackIdx(idx);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverStackIdx === idx) setDragOverStackIdx(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOverStackIdx(null);
                          if (draggedStackIdx !== null && draggedStackIdx !== idx) {
                            moveStackItemToIndex(draggedStackIdx, idx);
                          }
                          setDraggedStackIdx(null);
                        }}
                        onDragEnd={() => {
                          setDraggedStackIdx(null);
                          setDragOverStackIdx(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-background border shadow-2xs cursor-grab active:cursor-grabbing transition-all ${
                          isDragOver
                            ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                            : "border-slate-200 dark:border-border"
                        }`}
                      >
                        <GripVertical className="w-3 h-3 text-muted-foreground/50" />

                        <select
                          aria-label={`Position for ${tech}`}
                          value={idx}
                          onChange={(e) =>
                            moveStackItemToIndex(idx, Number(e.target.value))
                          }
                          className="h-5 px-1 rounded bg-muted text-[10px] font-bold text-foreground cursor-pointer"
                        >
                          {techStack.map((_, posIdx) => (
                            <option key={posIdx} value={posIdx}>
                              #{posIdx + 1}
                            </option>
                          ))}
                        </select>

                        <TechIcon name={tech} className="w-3.5 h-3.5" />
                        <span>{tech}</span>

                        <div className="flex items-center gap-0.5 pl-1 border-l border-border/60">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveStackItemToIndex(idx, idx - 1)}
                            className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-25"
                            title="Move left"
                          >
                            <ChevronLeft size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === techStack.length - 1}
                            onClick={() => moveStackItemToIndex(idx, idx + 1)}
                            className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-25"
                            title="Move right"
                          >
                            <ChevronRight size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSkillInStack(tech)}
                            className="p-0.5 text-muted-foreground hover:text-destructive"
                            title="Remove skill"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Available Skills Picker grouped by Category */}
            <div className="space-y-3 pt-3 border-t border-border/50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Pick from Your Skills Library
                </label>
                <div className="flex gap-2 max-w-xs">
                  <input
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomSkillToStack();
                      }
                    }}
                    placeholder="Or add custom skill..."
                    className="h-9 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={addCustomSkillToStack}
                    className="px-3 h-9 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background hover:bg-slate-50 dark:hover:bg-muted text-xs font-semibold shrink-0 transition-colors"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {allSkills.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No skills found in Skills Management yet. Use the custom skill input above or add skills in the Skills page.
                </p>
              ) : (
                <div className="space-y-3">
                  {categories.map((cat) => {
                    const catSkills = allSkills.filter(
                      (s) => s.categoryId === cat.id
                    );
                    if (catSkills.length === 0) return null;
                    return (
                      <div key={cat.id} className="space-y-1.5">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {cat.name}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {catSkills.map((s) => {
                            const selected = techStack.includes(s.name);
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => toggleSkillInStack(s.name)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border transition-all ${
                                  selected
                                    ? "bg-primary/15 border-primary text-primary font-semibold shadow-2xs"
                                    : "bg-white dark:bg-background border-slate-200 dark:border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                                }`}
                              >
                                <TechIcon name={s.name} className="w-3.5 h-3.5" />
                                {s.name}
                                {selected && <Check size={12} />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Edit-only Display Serial No */}
          {editingId && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-muted/20 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Serial No</p>
                <p className="text-xs text-muted-foreground">
                  Higher serial number appears first on the timeline.
                </p>
              </div>
              <input
                type="number"
                min={1}
                value={serialNo}
                onChange={(e) =>
                  setSerialNo(Math.max(1, Number(e.target.value) || 1))
                }
                className="flex h-10 w-24 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-background px-3 py-2 text-sm font-mono font-bold text-center focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          )}
        </form>
      </Drawer>

      {/* Media Picker for Company Logo */}
      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          setLogoUrl(url);
          setIsMediaPickerOpen(false);
        }}
        accept="image"
        uploadFolder="photos"
        confirmLabel="Use Company Logo"
      />
    </div>
  );
}
