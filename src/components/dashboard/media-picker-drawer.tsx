'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import {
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
import { Drawer } from '@/components/ui/drawer';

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
  /** Filter to images only ('image') or show everything ('all') */
  accept?: 'image' | 'all';
  /** Which R2 folder new uploads go into */
  uploadFolder?: 'photos' | 'files';
  /** Label for the confirm button. Defaults to "Select" */
  confirmLabel?: string;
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
  confirmLabel = 'Select',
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
      const query = tab === 'all' ? '' : `?folder=${tab}`;
      const res = await fetch(`/api/media${query}`);
      if (!res.ok) throw new Error('Failed');
      const data = (await res.json()) as { items: MediaItem[] };
      setItems(data.items);
    } catch {
      toast.error('Could not load media library.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      setSelected(null);
      void fetchMedia();
    });
    return () => { cancelled = true; };
  }, [open, fetchMedia]);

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
      if (!res.ok) throw new Error('Failed');
      toast.success('File deleted.');
      setItems((prev) => prev.filter((i) => i.key !== item.key));
      if (selected === item.url) setSelected(null);
    } catch {
      toast.error('Failed to delete file.');
    } finally {
      setDeleting(null);
    }
  };

  const filtered = items.filter((item) => {
    const matchSearch = item.filename.toLowerCase().includes(search.toLowerCase());
    const matchAccept = accept === 'image' ? isImage(item.filename) : true;
    return matchSearch && matchAccept;
  });

  // ── Toolbar (passed into Drawer header) ──────────────────────────────────
  const toolbar = (
    <div className="flex items-center gap-3 px-8 py-4 border-b border-slate-100 dark:border-border flex-wrap">
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-muted rounded-lg p-1 text-xs font-medium">
        {(['all', 'photos', 'files'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-md capitalize transition-colors ${
              tab === t
                ? 'bg-white dark:bg-background text-slate-900 dark:text-foreground shadow-sm'
                : 'text-slate-500 dark:text-muted-foreground hover:text-slate-800 dark:hover:text-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative flex-1 min-w-35">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search files…"
          className="w-full pl-8 pr-3 h-8 text-sm rounded-lg border border-slate-200 dark:border-border bg-white dark:bg-background text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      {/* Upload */}
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
      >
        {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
        {uploading ? 'Uploading…' : 'Upload'}
      </button>
    </div>
  );

  // ── Footer ───────────────────────────────────────────────────────────────
  const footer = (
    <div className="flex items-center justify-between gap-4">
      <p className="text-xs text-slate-400 dark:text-muted-foreground truncate max-w-xs">
        {selected ? selected.split('/').pop() : 'Click a file to select it'}
      </p>
      <div className="flex gap-2 shrink-0">
        <button
          onClick={onClose}
          className="px-5 py-2 text-sm rounded-xl border border-slate-200 dark:border-border text-slate-600 dark:text-muted-foreground hover:bg-slate-50 dark:hover:bg-muted transition-colors font-medium"
        >
          Cancel
        </button>
        <button
          onClick={() => { if (selected) { onSelect(selected); onClose(); } }}
          disabled={!selected}
          className="px-5 py-2 text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium disabled:opacity-40"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );

  return (
    <Drawer
      isOpen={open}
      onClose={onClose}
      title="Media Library"
      description={`${items.length} file${items.length !== 1 ? 's' : ''} in your R2 bucket`}
      headerActions={
        <button
          onClick={fetchMedia}
          disabled={loading}
          title="Refresh"
          className="h-9 w-9 flex items-center justify-center rounded-full border border-slate-200 dark:border-border hover:bg-slate-50 dark:hover:bg-muted text-slate-500 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      }
      footer={footer}
    >
      {/* Toolbar lives inside the scrollable area but is visually sticky via flex layout */}
      {toolbar}

      {/* Grid */}
      <div className="px-8 py-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <p className="text-sm">Loading media…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-slate-400">
            <ImageIcon className="w-9 h-9 opacity-30" />
            <p className="text-sm">{search ? 'No files match your search.' : 'No files uploaded yet.'}</p>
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
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-150 border-2 ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/20 shadow-md'
                      : 'border-slate-200 dark:border-border hover:border-primary/50'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="aspect-square bg-slate-50 dark:bg-muted relative">
                    {img ? (
                      <Image src={item.url} alt={item.filename} fill unoptimized className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-slate-300">
                        <FileText className="w-8 h-8" />
                        <span className="text-[10px] font-mono uppercase">{item.filename.split('.').pop()}</span>
                      </div>
                    )}

                    {/* Selected badge */}
                    {isSelected && (
                      <div className="absolute top-2 left-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center shadow">
                        <CheckCircle2 size={12} className="text-white" />
                      </div>
                    )}

                    {/* Hover actions */}
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(item.url);
                          toast.success('URL copied.');
                        }}
                        className="w-6 h-6 rounded-lg bg-white/90 dark:bg-background/90 flex items-center justify-center hover:bg-white shadow-sm text-slate-600 dark:text-foreground"
                        title="Copy URL"
                      >
                        <Copy size={11} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(item); }}
                        disabled={isBeingDeleted}
                        className="w-6 h-6 rounded-lg bg-white/90 dark:bg-background/90 flex items-center justify-center hover:bg-red-500 hover:text-white shadow-sm text-red-500 transition-colors"
                        title="Delete"
                      >
                        {isBeingDeleted ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="px-2 py-1.5 bg-white dark:bg-card border-t border-slate-100 dark:border-border">
                    <p className="text-[10px] font-medium truncate text-slate-700 dark:text-foreground">{item.filename}</p>
                    <p className="text-[9px] text-slate-400 dark:text-muted-foreground mt-0.5">{formatBytes(item.size)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Drawer>
  );
}
