"use client";
import { Skill } from '@/types';

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function SkillsPage() {
    const [skills, setSkills] = useState<Skill[]>([]);
  
  useEffect(() => {
    // getSkills().then(setSkills);
  }, []);

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      // await deleteSkill(id);
      setSkills(skills.filter(s => s.id !== id));
      toast.success("Skill deleted");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Skills</h1>
        <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Plus className="w-4 h-4 mr-2" />
          Add Skill
        </button>
      </div>
      
      <div className="border rounded-md">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
            <tr>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Proficiency</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((skill) => (
              <tr key={skill.id} className="border-b">
                <td className="px-6 py-4">{skill.name}</td>
                <td className="px-6 py-4">{skill.category}</td>
                <td className="px-6 py-4">
                  <div className="w-full bg-secondary rounded-full h-2.5">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${skill.proficiency}%` }}></div>
                  </div>
                </td>
                <td className="px-6 py-4 flex gap-2">
                  <button className="text-blue-500"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(skill.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {skills.length === 0 && (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No skills found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}