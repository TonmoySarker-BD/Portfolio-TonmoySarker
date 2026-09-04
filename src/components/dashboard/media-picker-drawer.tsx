'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import {
  X,
  Upload,
  Loader2,
  Search,
  ImageIcon,
  FileText,
  Copy,
  Trash2,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

export interface MediaItem {
  key: string;
  url: string;
  size: number;
  lastModified: string;
  folder: 'photos' | 'files';
  filename: string;
}

interface MediaPickerDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Called with the selected file's public URL */
  onSelect: (url: string) => void;
  /** If set, only show items whose mimeType starts with this prefix */
  accept?: 'image' | 'all';
  /** Which folder to upload new files into */
  uploadFolder?: 'photos' | 'files';
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImage(filename: string) {
  return /\.(png|jpe?g|webp|gif|svg|ico|avif)$/i.test(filename);
}

export function MediaPickerDrawer({
  open,
  onClose,
  onSelect,
  accept = 'all',
  uploadFolder = 'photos',
}: MediaPickerDrawerProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'photos' | 'files'>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const folder = tab === 'all' ? '' : `?folder=${tab}`;
      const res = await fetch(`/api/media${folder}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = (await res.json()) as { items: MediaItem[] };
      setItems(data.items);
    } catch {
      toast.error('Could not load media library.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    if (open) {
      setSelected(null);
      fetchMedia();
    }
  }, [open, fetchMedia]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', uploadFolder);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Upload failed');
      toast.success('Uploaded successfully');
      await fetchMedia();
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!confirm(`Delete "${item.filename}"? This cannot be undone.`)) return;
    setDeleting(item.key);
    try {
      const res = await fetch('/api/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: item.key }),
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('File deleted from R2 and database.');
      setItems((prev) => prev.filter((i) => i.key !== item.key));
      if (selected === item.url) setSelected(null);
    } catch {
      toast.error('Failed to delete file.');
    } finally {
      setDeleting(null);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard.');
  };

  const handleConfirmSelect = () => {
    if (!selected) return;
    onSelect(selected);
    onClose();
  };

  const filtered = items.filter((item) => {
    const matchSearch = item.filename.toLowerCase().includes(search.toLowerCase());
    const matchAccept = accept === 'image' ? isImage(item.filename) : true;
    return matchSearch && matchAccept;
  });

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-2xl bg-background border-l border-border shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="text-lg font-semibold">Media Library</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {items.length} file{items.length !== 1 ? 's' : ''} in R2
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchMedia}
              disabled={loading}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
              title="Refresh"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-5 py-3 border-b border-border/60 flex items-center gap-3 flex-wrap shrink-0">
          {/* Tabs */}
          <div className="flex gap-1 bg-muted rounded-lg p-1 text-xs font-medium">
            {(['all', 'photos', 'files'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md capitalize transition-colors ${
                  tab === t
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 min-w-[160px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files…"
              className="w-full pl-8 pr-3 h-8 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Upload */}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
          >
            {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-3">
              <Loader2 className="w-6 h-6 animate-spin" />
              <p className="text-sm">Loading media…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-2">
              <ImageIcon className="w-8 h-8 opacity-30" />
              <p className="text-sm">
                {search ? 'No files match your search.' : 'No files uploaded yet.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {filtered.map((item) => {
                const img = isImage(item.filename);
                const isSelected = selected === item.url;
                const isBeingDeleted = deleting === item.key;

                return (
                  <div
                    key={item.key}
                    onClick={() => setSelected(isSelected ? null : item.url)}
                    className={`group relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/30 shadow-md'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="aspect-square bg-muted/40 relative">
                      {img ? (
                        <Image
                          src={item.url}
                          alt={item.filename}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <FileText className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                      )}

                      {/* Selected checkmark */}
                      {isSelected && (
                        <div className="absolute top-1.5 left-1.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center shadow">
                          <CheckCircle2 size={13} className="text-primary-foreground" />
                        </div>
                      )}

                      {/* Hover actions */}
                      <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCopyUrl(item.url); }}
                          className="w-6 h-6 rounded-md bg-background/90 backdrop-blur flex items-center justify-center hover:bg-background shadow-sm"
                          title="Copy URL"
                        >
                          <Copy size={11} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(item); }}
                          disabled={isBeingDeleted}
                          className="w-6 h-6 rounded-md bg-background/90 backdrop-blur flex items-center justify-center hover:bg-red-500 hover:text-white shadow-sm text-red-500 transition-colors"
                          title="Delete"
                        >
                          {isBeingDeleted ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                        </button>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="px-2 py-1.5 bg-background border-t border-border/60">
                      <p className="text-[10px] font-medium truncate text-foreground leading-tight">
                        {item.filename}
                      </p>
                      <p className="text-[9px] text-muted-foreground mt-0.5">
                        {formatBytes(item.size)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border flex items-center justify-between gap-3 shrink-0 bg-muted/20">
          <p className="text-xs text-muted-foreground">
            {selected ? (
              <span className="truncate max-w-xs inline-block align-bottom">{selected}</span>
            ) : (
              'Click a file to select it'
            )}
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmSelect}
              disabled={!selected}
              className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40"
            >
              Select
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
