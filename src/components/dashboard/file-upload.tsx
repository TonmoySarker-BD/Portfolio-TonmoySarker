'use client';

import { useState, useRef } from 'react';
import { UploadCloud, File, X, Loader2, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface FileUploadProps {
  folder: 'photos' | 'projects' | 'resume' | 'avatars';
  accept?: string;
  maxSize?: number; // in MB
  onUploadComplete: (url: string) => void;
}

export default function FileUpload({ 
  folder, 
  accept = 'image/*', 
  maxSize = 5,
  onUploadComplete
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<{ url: string; type: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);

    // Validate size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }

    // Set preview
    const objectUrl = URL.createObjectURL(file);
    setPreview({
      url: objectUrl,
      type: file.type,
      name: file.name
    });

    // Upload
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    try {
      // Assuming a generic upload endpoint
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Upload failed');
      }

      const data = await res.json();
      onUploadComplete(data.url);
    } catch (err: any) {
      setError(err.message || 'Something went wrong during upload.');
      setPreview(null); // Clear preview on error
    } finally {
      setIsUploading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full">
      {!preview ? (
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-accent/50'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept={accept}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFile(e.target.files[0]);
              }
            }}
          />
          <UploadCloud className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="text-sm font-medium text-foreground">Click or drag file to this area to upload</p>
          <p className="text-xs text-muted-foreground mt-2">
            Support for a single or bulk upload. Maximum file size {maxSize}MB.
          </p>
        </div>
      ) : (
        <div className="relative border rounded-xl overflow-hidden bg-card p-4 flex items-center gap-4">
          {preview.type.startsWith('image/') ? (
            <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted">
              <Image src={preview.url} alt="Preview" fill className="object-cover" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
              <File className="w-8 h-8" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-foreground">{preview.name}</p>
            {isUploading && (
              <div className="flex items-center gap-2 mt-2">
                <Loader2 className="w-3 h-3 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Uploading...</span>
              </div>
            )}
          </div>

          {!isUploading && (
            <button 
              onClick={clearPreview}
              className="p-2 rounded-full hover:bg-destructive/10 text-destructive transition-colors"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive mt-2">{error}</p>
      )}
    </div>
  );
}
