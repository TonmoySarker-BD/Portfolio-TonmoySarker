"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getExperiences, createExperience, deleteExperience } from "@/actions/experience";
import type { Experience } from "@/types";

export default function ExperiencePage() {
  const [experiences, setExperience] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState("");

  useEffect(() => {
    let mounted = true;
    getExperiences().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          setExperience(res.data);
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim() || !startDate.trim()) return;

    setIsSubmitting(true);
    const res = await createExperience({
      company: company.trim(),
      role: role.trim(),
      startDate: startDate.trim(),
      endDate: isCurrent ? null : endDate.trim(),
      isCurrent,
      description: description.trim() || null,
    });

    if (res.success) {
      toast.success("Experience added successfully");
      setIsAddOpen(false);
      setCompany("");
      setRole("");
      setStartDate("");
      setEndDate("");
      setIsCurrent(false);
      setDescription("");

      const updated = await getExperiences();
      if (updated.success && updated.data) {
        setExperience(updated.data);
      }
    } else {
      toast.error(res.error || "Failed to add experience");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this experience?")) return;

    // Optimistic UI update
    const previous = experiences;
    setExperience((current) => current.filter((s) => s.id !== id));

    const res = await deleteExperience(id);
    if (!res.success) {
      setExperience(previous);
      toast.error(res.error || "Failed to delete experience");
    } else {
      toast.success("Experience deleted successfully");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Experience</h1>
        <button
          onClick={() => setIsAddOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Experience
        </button>
      </div>

      {isAddOpen && (
        <form onSubmit={handleCreate} className="p-6 border rounded-lg bg-card space-y-4 max-w-xl">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-lg font-semibold">Add Work Experience</h2>
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Job Title / Role</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Software Programmer"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Company</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Cansoft Technology"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Start Date</label>
              <input
                type="text"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="e.g. Jan 2023"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">End Date</label>
              <input
                type="text"
                disabled={isCurrent}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder={isCurrent ? "Present" : "e.g. Dec 2024"}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isCurrent"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-primary"
            />
            <label htmlFor="isCurrent" className="text-sm font-medium leading-none">
              I currently work here
            </label>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Responsibilities, achievements..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 text-sm border rounded-md hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? "Adding..." : "Add Experience"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground border rounded-lg">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading experiences...
          </div>
        ) : experiences.length === 0 ? (
          <div className="p-8 text-center border rounded-lg text-muted-foreground">
            No experience entries found. Click &quot;Add Experience&quot; to create one.
          </div>
        ) : (
          experiences.map((exp) => (
            <div
              key={exp.id}
              className="p-4 border rounded-lg flex justify-between items-start bg-card text-card-foreground hover:shadow-sm transition-shadow"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg">{exp.role}</h3>
                  <span className="text-sm text-primary font-medium">@{exp.company}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {exp.startDate} – {exp.isCurrent ? "Present" : exp.endDate}
                </p>
                {exp.description && (
                  <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                    {exp.description}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDelete(exp.id)}
                  className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                  title="Delete experience"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}