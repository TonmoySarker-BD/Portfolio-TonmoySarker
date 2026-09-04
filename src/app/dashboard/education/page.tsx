"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getEducation, createEducation, deleteEducation } from "@/actions/education";
import type { Education } from "@/types";

export default function EducationPage() {
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [institution, setInstitution] = useState("");
  const [degree, setDegree] = useState("");
  const [field, setField] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !degree.trim()) return;

    setIsSubmitting(true);
    const res = await createEducation({
      institution: institution.trim(),
      degree: degree.trim(),
      field: field.trim() || null,
      startDate: startDate.trim() || null,
      endDate: endDate.trim() || null,
      description: description.trim() || null,
    });

    if (res.success) {
      toast.success("Education added successfully");
      setIsAddOpen(false);
      setInstitution("");
      setDegree("");
      setField("");
      setStartDate("");
      setEndDate("");
      setDescription("");

      const updated = await getEducation();
      if (updated.success && updated.data) {
        setEducationList(updated.data);
      }
    } else {
      toast.error(res.error || "Failed to add education");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this education entry?")) return;

    // Optimistic UI update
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Education</h1>
        <button
          onClick={() => setIsAddOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Education
        </button>
      </div>

      {isAddOpen && (
        <form onSubmit={handleCreate} className="p-6 border rounded-lg bg-card space-y-4 max-w-xl">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-lg font-semibold">Add Education</h2>
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Institution</label>
            <input
              type="text"
              required
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. Bogura Polytechnic Institute"
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Degree</label>
              <input
                type="text"
                required
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="Diploma in Engineering"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Field of Study</label>
              <input
                type="text"
                value={field}
                onChange={(e) => setField(e.target.value)}
                placeholder="Computer Science & Technology"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Start Date</label>
              <input
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="e.g. 2018"
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">End Date</label>
              <input
                type="text"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="e.g. 2022"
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
              placeholder="Achievements, coursework..."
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
              {isSubmitting ? "Adding..." : "Add Education"}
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
          educationList.map((edu) => (
            <div
              key={edu.id}
              className="p-4 border rounded-lg flex justify-between items-start bg-card text-card-foreground hover:shadow-sm transition-shadow"
            >
              <div className="space-y-1">
                <h3 className="font-semibold text-lg">{edu.institution}</h3>
                <p className="text-sm text-primary font-medium">
                  {edu.degree} {edu.field ? `– ${edu.field}` : ""}
                </p>
                {(edu.startDate || edu.endDate) && (
                  <p className="text-xs text-muted-foreground">
                    {edu.startDate || "N/A"} – {edu.endDate || "N/A"}
                  </p>
                )}
                {edu.description && (
                  <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                    {edu.description}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDelete(edu.id)}
                  className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                  title="Delete education"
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