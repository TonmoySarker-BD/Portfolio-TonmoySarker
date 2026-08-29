"use client";
import { ResumeVersion } from '@/types';

import { useState, useEffect } from "react";
import { Upload, CheckCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ResumePage() {
    const [versions, setVersions] = useState<ResumeVersion[]>([]);
  
  useEffect(() => {
    // getResumeVersions().then(setVersions);
  }, []);

  const handleSetUser = async (_id: string) => {
    toast.success("Active resume updated");
  };

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      setVersions(versions.filter(v => v.id !== id));
      toast.success("Resume deleted");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Resume Management</h1>
        <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Upload className="w-4 h-4 mr-2" />
          Upload New Version
        </button>
      </div>
      
      <div className="bg-muted/30 p-4 rounded-lg text-sm mb-6 border">
        <p>Public download URL: <strong>tonmoysarker.com/resume</strong></p>
        <p className="text-muted-foreground">Visitors will download as TonmoySarkerResume.pdf</p>
      </div>
      
      <div className="border rounded-md">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
            <tr>
              <th className="px-6 py-3">Version</th>
              <th className="px-6 py-3">File Name</th>
              <th className="px-6 py-3">Size</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Uploaded At</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((v) => (
              <tr key={v.id} className="border-b">
                <td className="px-6 py-4">v{v.version}</td>
                <td className="px-6 py-4">{v.fileName}</td>
                <td className="px-6 py-4">{((v.fileSize || 0) / 1024).toFixed(1)} KB</td>
                <td className="px-6 py-4">
                  {v.isActive ? (
                    <span className="inline-flex items-center text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs font-medium">
                      <CheckCircle className="w-3 h-3 mr-1" /> Active
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Inactive</span>
                  )}
                </td>
                <td className="px-6 py-4">{v.uploadedAt ? new Date(v.uploadedAt).toLocaleDateString() : 'N/A'}</td>
                <td className="px-6 py-4 flex gap-2">
                  {!v.isActive && (
                    <button onClick={() => handleSetUser(v.id)} className="text-blue-500 hover:underline text-xs font-medium">Set Active</button>
                  )}
                  <button onClick={() => handleDelete(v.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {versions.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No resume versions found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}