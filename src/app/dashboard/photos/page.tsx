'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  Upload,
  Loader2,
  Search,
  ImageIcon,
  FileText,
  Copy,
  Trash2,
  RefreshCw,
  FolderOpen,
} from 'lucide-react';
import { toast } from 'sonner';

interface MediaItem {
  key: string;
  url: string;
  size: number;
  lastModified: string;
  folder: 'photos' | 'files';
  filename: string;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImage(filename: string) {
  return /\.(png|jpe?g|webp|gif|svg|ico|avif)$/i.test(filename);
}

export default function MediaLibraryPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'photos' | 'files'>('all');

  const photoInputRef = useRef<HTMLInputElement>(null);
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
    let cancelled = false;
    void Promise.resolve().then(() => { if (!cancelled) void fetchMedia(); });
    return () => { cancelled = true; };
  }, [fetchMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, folder: 'photos' | 'files') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', folder);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Upload failed');
      toast.success(`Uploaded to ${folder}/`);
      await fetchMedia();
    } catch {
      toast.error('Upload failed.');
    } finally {
      setUploading(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!confirm(`Delete "${item.filename}"?\n\nThis removes the file from R2 and clears it from any linked database records.`)) return;
    setDeleting(item.key);
    try {
      const res = await fetch('/api/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: item.key }),
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('File deleted.');
      setItems((prev) => prev.filter((i) => i.key !== item.key));
    } catch {
      toast.error('Failed to delete file.');
    } finally {
      setDeleting(null);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied.');
  };

  const filtered = items.filter((item) =>
    item.filename.toLowerCase().includes(search.toLowerCase())
  );

  const totalSize = items.reduce((sum, i) => sum + i.size, 0);
  const photoCount = items.filter((i) => i.folder === 'photos').length;
  const fileCount = items.filter((i) => i.folder === 'files').length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Media Library</h1>
          <p className="text-sm text-muted-foreground mt-1">
            All files stored in your Cloudflare R2 bucket — {items.length} files · {formatBytes(totalSize)}
          </p>
        </div>

        {/* Upload buttons */}
        <div className="flex items-center gap-2">
          <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, 'photos')} />
          <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleUpload(e, 'files')} />

          <button
            onClick={() => photoInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-sm font-medium transition-colors disabled:opacity-50"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />}
            Upload Photo
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium transition-colors disabled:opacity-50"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            Upload File
          </button>
        </div>
      </div>

      {/* Stat chips */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'Total files', value: items.length, icon: FolderOpen },
          { label: 'Photos', value: photoCount, icon: ImageIcon },
          { label: 'Files', value: fileCount, icon: FileText },
          { label: 'Total size', value: formatBytes(totalSize), icon: null },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-xl border bg-card text-sm">
            {Icon && <Icon size={14} className="text-primary" />}
            <span className="text-muted-foreground">{label}:</span>
            <span className="font-semibold">{value}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-lg p-1 text-sm font-medium">
          {(['all', 'photos', 'files'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md capitalize transition-colors ${
                tab === t
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t === 'all' ? 'All' : t === 'photos' ? `Photos (${photoCount})` : `Files (${fileCount})`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-50 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename…"
            className="w-full pl-9 pr-3 h-9 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <button
          onClick={fetchMedia}
          disabled={loading}
          className="ml-auto p-2 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground"
          title="Refresh"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-3">
          <Loader2 className="w-7 h-7 animate-spin" />
          <p className="text-sm">Loading files from R2…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-3 border rounded-xl bg-muted/20">
          <FolderOpen className="w-10 h-10 opacity-30" />
          <p className="text-sm font-medium">
            {search ? 'No files match your search.' : 'No files uploaded yet.'}
          </p>
          {!search && (
            <p className="text-xs">Use the Upload buttons above to add your first file.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((item) => {
            const img = isImage(item.filename);
            const isBeingDeleted = deleting === item.key;

            return (
              <div
                key={item.key}
                className="group relative rounded-xl border border-border overflow-hidden bg-card hover:border-primary/50 hover:shadow-md transition-all duration-150"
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
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-muted-foreground/50">
                      <FileText className="w-9 h-9" />
                      <span className="text-[10px] font-mono uppercase">
                        {item.filename.split('.').pop()}
                      </span>
                    </div>
                  )}

                  {/* Folder badge */}
                  <div className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide ${
                    item.folder === 'photos'
                      ? 'bg-blue-500/90 text-white'
                      : 'bg-amber-500/90 text-white'
                  }`}>
                    {item.folder}
                  </div>

                  {/* Hover action overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleCopyUrl(item.url)}
                      className="w-8 h-8 rounded-lg bg-background/90 flex items-center justify-center hover:bg-white transition-colors shadow"
                      title="Copy URL"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      disabled={isBeingDeleted}
                      className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors shadow text-white"
                      title="Delete"
                    >
                      {isBeingDeleted ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="px-2.5 py-2 border-t border-border/60">
                  <p className="text-[11px] font-medium truncate text-foreground" title={item.filename}>
                    {item.filename}
                  </p>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] text-muted-foreground">{formatBytes(item.size)}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(item.lastModified).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}