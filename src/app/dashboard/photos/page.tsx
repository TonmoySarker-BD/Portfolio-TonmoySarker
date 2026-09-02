"use client";
import { Photo } from '@/types';

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import FileUpload from "@/components/dashboard/file-upload";
import { createPhoto, deletePhoto, getPhotos } from "@/actions/photos";

export default function PhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [alt, setAlt] = useState("");
  const [description, setDescription] = useState("");
  
  useEffect(() => {
    getPhotos().then((result) => {
      if (result.success) setPhotos(result.data ?? []);
      else toast.error(result.error);
    });
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure?")) {
      const result = await deletePhoto(id);
      if (result.success) {
        setPhotos((currentPhotos) => currentPhotos.filter((photo) => photo.id !== id));
        toast.success("Photo deleted");
      } else {
        toast.error(result.error);
      }
    }
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!imageUrl) {
      toast.error("Upload an image first");
      return;
    }

    setIsSaving(true);
    const result = await createPhoto({
      title,
      slug: title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
      alt,
      description,
      imageUrl,
    });

    if (result.success) {
      const photosResult = await getPhotos();
      if (photosResult.success) setPhotos(photosResult.data ?? []);
      setIsUploadOpen(false);
      setImageUrl("");
      setTitle("");
      setAlt("");
      setDescription("");
      toast.success("Photo uploaded");
    } else {
      toast.error(result.error);
    }
    setIsSaving(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Photos</h1>
        <button onClick={() => setIsUploadOpen((open) => !open)} className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          <Plus className="w-4 h-4 mr-2" />
          Upload Photo
        </button>
      </div>

      {isUploadOpen && (
        <form onSubmit={handleCreate} className="space-y-4 rounded-lg border bg-card p-6 max-w-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upload a photo</h2>
            <button type="button" onClick={() => setIsUploadOpen(false)} className="p-1 text-muted-foreground hover:text-foreground" aria-label="Close upload form">
              <X className="w-4 h-4" />
            </button>
          </div>
          <FileUpload folder="photos" onUploadComplete={setImageUrl} />
          <div className="grid gap-4 sm:grid-cols-2">
            <input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="Title" className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
            <input value={alt} onChange={(event) => setAlt(event.target.value)} required placeholder="Alt text" className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          </div>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description (optional)" className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
          <button type="submit" disabled={isSaving || !imageUrl} className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">
            {isSaving ? "Saving..." : "Save Photo"}
          </button>
        </form>
      )}
      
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