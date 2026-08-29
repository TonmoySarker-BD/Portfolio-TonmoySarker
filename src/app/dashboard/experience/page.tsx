"use client";
import { Experience } from '@/types';

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ExperiencePage() {
    const [experiences, setExperience] = useState<Experience[]>([]);
  
  useEffect(() => {
    // getExperiences().then(setExperience);
  }, []);

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      setExperience(experiences.filter(s => s.id !== id));
      toast.success("Experience deleted");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Experience</h1>
        <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Plus className="w-4 h-4 mr-2" />
          Add Experience
        </button>
      </div>
      
      <div className="grid gap-4">
        {experiences.map((exp) => (
          <div key={exp.id} className="p-4 border rounded-lg flex justify-between items-start bg-card text-card-foreground">
            <div>
              <h3 className="font-semibold text-lg">{exp.role}</h3>
              <p className="text-muted-foreground">{exp.company}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {exp.startDate} - {exp.isCurrent ? "Present" : exp.endDate}
              </p>
              <p className="mt-2 text-sm line-clamp-2">{exp.description}</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-md"><Edit className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(exp.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-md"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {experiences.length === 0 && (
          <div className="p-8 text-center border rounded-lg text-muted-foreground">No experience entries found.</div>
        )}
      </div>
    </div>
  );
}