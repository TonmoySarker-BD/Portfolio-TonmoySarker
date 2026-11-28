"use client";

import { useState, useEffect, useRef } from "react";
import { Upload, CheckCircle, Trash2, Loader2, FileText, ExternalLink, Download } from "lucide-react";
import { toast } from "sonner";
import {
  getResumeVersions,
  uploadResume,
  setActiveVersion,
  deleteResumeVersion,
} from "@/actions/resume";
import type { ResumeVersion } from "@/types";

export default function ResumePage() {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;
    getResumeVersions().then((res) => {
      if (!mounted) return;
      if (res.success && res.data) {
        setVersions(res.data);
      } else if (res.error) {
        toast.error(res.error);
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.type === "application/x-pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      toast.error("Please upload a PDF file only");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("File size must be 4MB or less");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await uploadResume(formData);
      if (res.success) {
        toast.success("New resume version uploaded successfully");
        const updated = await getResumeVersions();
        if (updated.success && updated.data) {
          setVersions(updated.data);
        }
      } else {
        toast.error(res.error || "Failed to upload resume");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload resume");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSetActive = async (id: string) => {
    // Optimistic UI update
    const previous = versions;
    setVersions((current) =>
      current.map((v) => ({
        ...v,
        isActive: v.id === id,
      }))
    );

    try {
      const res = await setActiveVersion(id);
      if (!res.success) {
        setVersions(previous);
        toast.error(res.error || "Failed to set active version");
      } else {
        toast.success("Active resume version updated");
      }
    } catch (err) {
      setVersions(previous);
      toast.error(err instanceof Error ? err.message : "Failed to set active version");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume version?")) return;

    // Optimistic UI update
    const previous = versions;
    setVersions((current) => current.filter((v) => v.id !== id));

    try {
      const res = await deleteResumeVersion(id);
      if (!res.success) {
        setVersions(previous);
        toast.error(res.error || "Failed to delete resume version");
      } else {
        toast.success("Resume version deleted successfully");
        const updated = await getResumeVersions();
        if (updated.success && updated.data) {
          setVersions(updated.data);
        }
      }
    } catch (err) {
      setVersions(previous);
      toast.error(err instanceof Error ? err.message : "Failed to delete resume version");
    }
  };

  const hasActiveVersion = versions.some((v) => v.isActive);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Resume Management</h1>
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/pdf,.pdf"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4 shadow-sm disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            {isUploading ? "Uploading PDF..." : "Upload New Version"}
          </button>
        </div>
      </div>

      <div className="bg-muted/30 p-4 rounded-lg text-sm border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Public download endpoint: <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">/resume</code>
          </p>
          <p className="text-muted-foreground text-xs pl-6">
            Stored in R2 <code className="bg-muted px-1 py-0.5 rounded font-mono">files/</code> folder (max 4MB PDF). Downloads are delivered as <strong>TonmoySarkerResume.pdf</strong>.
          </p>
        </div>
        {hasActiveVersion && (
          <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0">
            <a
              href="/resume?view=1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border bg-background hover:bg-accent text-xs font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Active
            </a>
            <a
              href="/resume"
              download="TonmoySarkerResume.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Active
            </a>
          </div>
        )}
      </div>

      <div className="border rounded-md bg-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
            <tr>
              <th className="px-6 py-3">Version</th>
              <th className="px-6 py-3">File Name</th>
              <th className="px-6 py-3">Size</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Uploaded At</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                  Loading resume versions...
                </td>
              </tr>
            ) : versions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  No resume versions found. Click &quot;Upload New Version&quot; to add one.
                </td>
              </tr>
            ) : (
              versions.map((v) => (
                <tr key={v.id} className="border-b hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-semibold">v{v.version}</td>
                  <td className="px-6 py-4">
                    <a
                      href={v.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-medium"
                    >
                      {v.fileName}
                    </a>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {((v.fileSize || 0) / 1024).toFixed(1)} KB
                  </td>
                  <td className="px-6 py-4">
                    {v.isActive ? (
                      <span className="inline-flex items-center text-green-600 bg-green-100 dark:bg-green-950/50 dark:text-green-400 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        <CheckCircle className="w-3 h-3 mr-1" /> Active
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-xs">Inactive</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {v.uploadedAt ? new Date(v.uploadedAt).toLocaleDateString() : "N/A"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-3">
                      {!v.isActive && (
                        <button
                          onClick={() => handleSetActive(v.id)}
                          className="text-primary hover:underline text-xs font-medium"
                        >
                          Set Active
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(v.id)}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                        title="Delete version"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}