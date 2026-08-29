"use client";
import { Photo } from '@/types';

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

export default function PhotosPage() {
    const [photos, setPhotos] = useState<Photo[]>([]);
  
  useEffect(() => {
    // getPhotos().then(setPhotos);
  }, []);

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      setPhotos(photos.filter(p => p.id !== id));
      toast.success("Photo deleted");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Photos</h1>
        <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Plus className="w-4 h-4 mr-2" />
          Upload Photo
        </button>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {photos.map((photo) => (
          <div key={photo.id} className="group relative border rounded-lg overflow-hidden bg-card">
            <div className="aspect-square relative">
              <Image src={photo.imageUrl} alt={photo.alt} fill className="object-cover" />
            </div>
            <div className="p-3">
              <p className="font-medium truncate">{photo.title}</p>
              {photo.featured && <span className="inline-block px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full mt-1">Featured</span>}
            </div>
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 bg-background/80 backdrop-blur rounded-md text-blue-500 hover:bg-background"><Edit className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(photo.id)} className="p-1.5 bg-background/80 backdrop-blur rounded-md text-red-500 hover:bg-background"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {photos.length === 0 && (
          <div className="col-span-full p-8 text-center border rounded-lg text-muted-foreground">No photos found.</div>
        )}
      </div>
    </div>
  );
}