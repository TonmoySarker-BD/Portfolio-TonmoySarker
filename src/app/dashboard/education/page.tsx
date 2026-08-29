"use client";
import { Education } from '@/types';

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function EducationPage() {
    const [education, setEducation] = useState<Education[]>([]);
  
  useEffect(() => {
    // getEducation().then(setEducation);
  }, []);

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      setEducation(education.filter(s => s.id !== id));
      toast.success("Education deleted");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Education</h1>
        <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Plus className="w-4 h-4 mr-2" />
          Add Education
        </button>
      </div>
      
      <div className="grid gap-4">
        {education.map((edu) => (
          <div key={edu.id} className="p-4 border rounded-lg flex justify-between items-start bg-card text-card-foreground">
            <div>
              <h3 className="font-semibold text-lg">{edu.institution}</h3>
              <p className="text-muted-foreground">{edu.degree} - {edu.field}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {edu.startDate} - {edu.endDate}
              </p>
              <p className="mt-2 text-sm line-clamp-2">{edu.description}</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-md"><Edit className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(edu.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-md"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {education.length === 0 && (
          <div className="p-8 text-center border rounded-lg text-muted-foreground">No education entries found.</div>
        )}
      </div>
    </div>
  );
}