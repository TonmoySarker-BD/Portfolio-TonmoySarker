"use client";
import { Project } from '@/types';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
  
  useEffect(() => {
    // getProjects().then(setProjects);
  }, []);

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      // await deleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
      toast.success("Project deleted");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <Link href="/dashboard/projects/new" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Link>
      </div>
      
      <div className="border rounded-md">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
            <tr>
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Slug</th>
              <th className="px-6 py-3">Featured</th>
              <th className="px-6 py-3">Tech Stack</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id} className="border-b">
                <td className="px-6 py-4">{project.title}</td>
                <td className="px-6 py-4">{project.slug}</td>
                <td className="px-6 py-4">{project.featured ? 'Yes' : 'No'}</td>
                <td className="px-6 py-4">{(project.techStack as string[] || []).join(', ')}</td>
                <td className="px-6 py-4 flex gap-2">
                  <Link href={`/dashboard/projects/${project.id}/edit`} className="text-blue-500"><Edit className="w-4 h-4" /></Link>
                  <button onClick={() => handleDelete(project.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No projects found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}