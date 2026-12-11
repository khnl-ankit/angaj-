'use client';

import { CheckCircle2, Trash2, UploadCloud, XCircle } from 'lucide-react';
import { type DragEvent, useRef, useState } from 'react';
import type {
  GalleryCategory,
  GalleryImage,
  GallerySpan,
  PublishStatus,
} from '@/types/database';
import {
  uploadImageWithProgress,
  validateImageFile,
} from './adminTypes';

interface PendingPhoto {
  localId: string;
  file: File;
  previewUrl: string;
  title: string;
  caption: string;
  description: string;
  categoryId: string;
  layoutSpan: GallerySpan;
  status: PublishStatus;
  progress: number;
  uploadState: 'queued' | 'uploading' | 'done' | 'error';
  error?: string;
}

interface PhotoManagerTabProps {
  categories: GalleryCategory[];
  onUploaded: (item: GalleryImage) => void;
}

export function PhotoManagerTab({
  categories,
  onUploaded,
}: PhotoManagerTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<PendingPhoto[]>([]);
  const [globalError, setGlobalError] = useState('');
  const [globalSuccess, setGlobalSuccess] = useState('');

  const defaultCategoryId = categories[0]?.id ?? '';

  const addFiles = (files: FileList | File[]) => {
    setGlobalError('');
    setGlobalSuccess('');
    const list = Array.from(files);
    const errors: string[] = [];
    const accepted: PendingPhoto[] = [];

    for (const file of list) {
      const err = validateImageFile(file);
      if (err) {
        errors.push(err);
        continue;
      }
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      accepted.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: cleanName,
        caption: '',
        description: '',
        categoryId: defaultCategoryId,
        layoutSpan: 'standard',
        status: 'published',
        progress: 0,
        uploadState: 'queued',
      });
    }

    if (errors.length > 0) setGlobalError(errors.join(' '));
    if (accepted.length > 0) setQueue((prev) => [...prev, ...accepted]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const updateItem = (localId: string, patch: Partial<PendingPhoto>) => {
    setQueue((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((p) => p.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.localId !== localId);
    });
  };

  const uploadSingle = async (item: PendingPhoto) => {
    updateItem(item.localId, {
      uploadState: 'uploading',
      progress: 5,
      error: undefined,
    });

    try {
      const { publicUrl, storagePath } = await uploadImageWithProgress(
        item.file,
        'gallery',
        (pct) => updateItem(item.localId, { progress: pct }),
      );

      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title.trim() || item.file.name,
          caption: item.caption,
          description: item.description,
          category_id: item.categoryId || null,
          image_url: publicUrl,
          storage_path: storagePath,
          layout_span: item.layoutSpan,
          status: item.status,
        }),
      });

      const payload = (await res.json()) as {
        item?: GalleryImage;
        error?: string;
      };
      if (!res.ok || !payload.item) {
        throw new Error(payload.error || 'Failed to save gallery metadata.');
      }

      updateItem(item.localId, { uploadState: 'done', progress: 100 });
      onUploaded(payload.item);
      setGlobalSuccess(`Uploaded "${payload.item.title}" to persistent storage.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Upload failed unexpectedly.';
      updateItem(item.localId, { uploadState: 'error', error: message });
      setGlobalError(message);
    }
  };

  const uploadAllQueued = async () => {
    setGlobalError('');
    setGlobalSuccess('');
    const targets = queue.filter(
      (q) => q.uploadState === 'queued' || q.uploadState === 'error',
    );
    for (const item of targets) {
      await uploadSingle(item);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
          Photo Manager
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Drag and drop single or multiple photographs. Supported formats: JPG,
          PNG, WEBP, AVIF (max 10 MB each).
        </p>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`editorial-grid-border flex flex-col items-center justify-center border-2 border-dashed p-10 text-center transition ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--bg-card)]'
            : 'bg-[var(--bg-secondary)]/50 hover:border-[var(--accent)]'
        }`}
      >
        <UploadCloud className="h-9 w-9 text-[var(--accent)]" />
        <p className="font-editorial mt-3 text-lg font-bold text-[var(--text-primary)]">
          Drop photographs here
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          or select files from your device to preview, tag, and publish
        </p>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="font-mono-label mt-5 border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--btn-on-accent)]"
        >
          Choose Photographs
        </button>
      </div>

      {globalError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200"
        >
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{globalError}</span>
        </div>
      )}

      {globalSuccess && (
        <div
          role="status"
          className="flex items-start gap-2.5 border border-[var(--accent)] bg-[var(--bg-card)] p-3.5 text-xs text-[var(--text-primary)]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span>{globalSuccess}</span>
        </div>
      )}

      {/* Upload Queue */}
      {queue.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-label text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Queued Files ({queue.length})
            </span>
            <button
              type="button"
              onClick={uploadAllQueued}
              className="font-mono-label border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--btn-on-accent)]"
            >
              Upload All Queued
            </button>
          </div>

          <div className="space-y-4">
            {queue.map((item) => (
              <div
                key={item.localId}
                className="editorial-surface grid gap-5 p-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-3">
                  <div className="editorial-grid-border aspect-[4/3] overflow-hidden border bg-[var(--bg-main)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="font-mono-label mt-2 truncate text-[11px] text-[var(--text-secondary)]">
                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>

                <div className="grid gap-3 sm:col-span-9 sm:grid-cols-2">
                  <div>
                    <label className="font-mono-label mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Title
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateItem(item.localId, { title: e.target.value })
                      }
                      className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="font-mono-label mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Category
                    </label>
                    <select
                      value={item.categoryId}
                      onChange={(e) =>
                        updateItem(item.localId, { categoryId: e.target.value })
                      }
                      className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-mono-label mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Caption
                    </label>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) =>
                        updateItem(item.localId, { caption: e.target.value })
                      }
                      placeholder="Short editorial caption"
                      className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-mono-label mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                        Layout Span
                      </label>
                      <select
                        value={item.layoutSpan}
                        onChange={(e) =>
                          updateItem(item.localId, {
                            layoutSpan: e.target.value as GallerySpan,
                          })
                        }
                        className="editorial-grid-border w-full border bg-[var(--bg-main)] px-2.5 py-2 text-sm text-[var(--text-primary)]"
                      >
                        <option value="standard">Standard</option>
                        <option value="wide">Wide (2 Cols)</option>
                        <option value="tall">Tall Portrait</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-mono-label mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                        Visibility
                      </label>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateItem(item.localId, {
                            status: e.target.value as PublishStatus,
                          })
                        }
                        className="editorial-grid-border w-full border bg-[var(--bg-main)] px-2.5 py-2 text-sm text-[var(--text-primary)]"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-mono-label mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Description
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.localId, { description: e.target.value })
                      }
                      placeholder="Optional extended story or context"
                      className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  {/* Progress & Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2">
                    <div className="flex-1">
                      <div className="h-1.5 w-full bg-[var(--bg-main)]">
                        <div
                          className="h-full bg-[var(--accent)] transition-all"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      {item.error && (
                        <p className="mt-1 text-xs text-rose-400">
                          {item.error}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {item.uploadState !== 'done' ? (
                        <button
                          type="button"
                          disabled={item.uploadState === 'uploading'}
                          onClick={() => uploadSingle(item)}
                          className="font-mono-label border border-[var(--accent)] bg-[var(--accent)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--btn-on-accent)] disabled:opacity-50"
                        >
                          {item.uploadState === 'uploading'
                            ? `${item.progress}%`
                            : 'Upload'}
                        </button>
                      ) : (
                        <span className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--accent)]">
                          Uploaded
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeItem(item.localId)}
                        aria-label="Remove from queue"
                        className="editorial-grid-border border p-1.5 text-[var(--text-secondary)] hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
