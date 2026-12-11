'use client';

import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  GalleryCategory,
  GalleryImage,
  GallerySpan,
  PublishStatus,
} from '@/types/database';

interface GalleryManagerTabProps {
  categories: GalleryCategory[];
  images: GalleryImage[];
  onChangeImages: (next: GalleryImage[]) => void;
}

export function GalleryManagerTab({
  categories,
  images,
  onChangeImages,
}: GalleryManagerTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<GalleryImage | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(() => {
    return images.filter((img) => {
      const matchCategory =
        categoryFilter === 'all' || img.category_id === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        img.title.toLowerCase().includes(q) ||
        (img.caption || '').toLowerCase().includes(q) ||
        (img.description || '').toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [images, categoryFilter, searchQuery]);

  const persistOrder = async (reordered: GalleryImage[]) => {
    const withOrders = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));
    onChangeImages(withOrders);

    await fetch('/api/admin/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reorder: withOrders.map((item) => ({
          id: item.id,
          sort_order: item.sort_order,
        })),
      }),
    });
    setFeedback('Gallery order saved.');
  };

  const moveBy = async (id: string, delta: -1 | 1) => {
    const idx = images.findIndex((i) => i.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    await persistOrder(copy);
  };

  const handleDropOnCard = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const fromIdx = images.findIndex((i) => i.id === draggedId);
    const toIdx = images.findIndex((i) => i.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const copy = [...images];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setDraggedId(null);
    await persistOrder(copy);
  };

  const toggleStatus = async (item: GalleryImage) => {
    const nextStatus: PublishStatus =
      item.status === 'published' ? 'draft' : 'published';
    setBusyId(item.id);
    const res = await fetch('/api/admin/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, status: nextStatus }),
    });
    setBusyId(null);
    if (res.ok) {
      const payload = (await res.json()) as { item: GalleryImage };
      onChangeImages(
        images.map((img) => (img.id === item.id ? payload.item : img)),
      );
      setFeedback(`"${item.title}" marked as ${nextStatus}.`);
    }
  };

  const saveEdit = async () => {
    if (!editingItem) return;
    setBusyId(editingItem.id);
    const res = await fetch('/api/admin/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingItem.id,
        title: editingItem.title,
        caption: editingItem.caption,
        description: editingItem.description,
        category_id: editingItem.category_id,
        layout_span: editingItem.layout_span,
        status: editingItem.status,
      }),
    });
    setBusyId(null);
    if (res.ok) {
      const payload = (await res.json()) as { item: GalleryImage };
      onChangeImages(
        images.map((img) => (img.id === editingItem.id ? payload.item : img)),
      );
      setEditingItem(null);
      setFeedback('Image details updated.');
    }
  };

  const deleteImage = async (item: GalleryImage) => {
    if (!window.confirm(`Permanently delete "${item.title}"?`)) return;
    setBusyId(item.id);
    const res = await fetch('/api/admin/gallery', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id }),
    });
    setBusyId(null);
    if (res.ok) {
      onChangeImages(images.filter((img) => img.id !== item.id));
      setFeedback(`Deleted "${item.title}".`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Gallery Manager
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Search, filter, drag cards to reorder, edit captions, publish/unpublish,
            or delete photographs.
          </p>
        </div>

        {feedback && (
          <span className="font-mono-label text-xs text-[var(--accent)]">
            {feedback}
          </span>
        )}
      </div>

      {/* Filters & Search */}
      <div className="editorial-surface grid gap-4 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-7">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, caption, or description..."
            className="editorial-grid-border w-full border bg-[var(--bg-main)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="sm:col-span-5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Thumbnails Grid */}
      {filtered.length === 0 ? (
        <div className="editorial-surface p-10 text-center text-sm text-[var(--text-secondary)]">
          No gallery photographs match your filter. Upload images in Photo Manager.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              draggable={categoryFilter === 'all' && !searchQuery}
              onDragStart={() => setDraggedId(item.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropOnCard(item.id)}
              className="editorial-surface flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-main)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`font-mono-label absolute left-2.5 top-2.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                      item.status === 'published'
                        ? 'border-[var(--accent)] bg-[var(--bg-main)]/85 text-[var(--accent)]'
                        : 'border-amber-400/50 bg-[var(--bg-main)]/85 text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial truncate text-base font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <span className="font-mono-label shrink-0 text-[10px] uppercase text-[var(--text-secondary)]">
                      {item.category?.name || 'Uncategorized'}
                    </span>
                  </div>
                  {item.caption && (
                    <p className="mt-1 line-clamp-1 text-xs text-[var(--text-secondary)]">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>

              <div className="editorial-grid-border flex items-center justify-between border-t px-3 py-2.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveBy(item.id, -1)}
                    title="Move earlier"
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBy(item.id, 1)}
                    title="Move later"
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => toggleStatus(item)}
                    title={
                      item.status === 'published' ? 'Unpublish' : 'Publish'
                    }
                    className="editorial-grid-border border p-1.5 text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    {item.status === 'published' ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...item })}
                    title="Edit details"
                    className="editorial-grid-border border p-1.5 text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => deleteImage(item)}
                    title="Delete image"
                    className="editorial-grid-border border p-1.5 text-rose-400 hover:border-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Details Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="editorial-surface w-full max-w-lg p-6">
            <div className="editorial-grid-border mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                Edit Photograph Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="font-mono-label mb-1 block text-[11px] uppercase text-[var(--text-secondary)]">
                  Title
                </label>
                <input
                  type="text"
                  value={editingItem.title}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, title: e.target.value })
                  }
                  className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono-label mb-1 block text-[11px] uppercase text-[var(--text-secondary)]">
                    Category
                  </label>
                  <select
                    value={editingItem.category_id || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        category_id: e.target.value || null,
                      })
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
                  <label className="font-mono-label mb-1 block text-[11px] uppercase text-[var(--text-secondary)]">
                    Layout Span
                  </label>
                  <select
                    value={editingItem.layout_span}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        layout_span: e.target.value as GallerySpan,
                      })
                    }
                    className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    <option value="standard">Standard</option>
                    <option value="wide">Wide</option>
                    <option value="tall">Tall</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-mono-label mb-1 block text-[11px] uppercase text-[var(--text-secondary)]">
                  Caption
                </label>
                <input
                  type="text"
                  value={editingItem.caption || ''}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, caption: e.target.value })
                  }
                  className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="font-mono-label mb-1 block text-[11px] uppercase text-[var(--text-secondary)]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingItem.description || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      description: e.target.value,
                    })
                  }
                  className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="editorial-grid-border border px-4 py-2 text-xs uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyId === editingItem.id}
                  onClick={saveEdit}
                  className="font-mono-label border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
