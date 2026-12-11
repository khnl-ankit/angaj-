'use client';

import { Expand } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GalleryCategory, GalleryImage } from '@/types/database';
import { LightboxModal, type LightboxSlide } from './LightboxModal';
import { Reveal } from './Reveal';

interface GallerySectionProps {
  categories: GalleryCategory[];
  images: GalleryImage[];
  columns?: number;
}

export function GallerySection({
  categories,
  images,
  columns = 3,
}: GallerySectionProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredImages = useMemo(() => {
    if (selectedSlug === 'all') return images;
    return images.filter((img) => {
      const catSlug = img.category?.slug?.toLowerCase();
      return catSlug === selectedSlug;
    });
  }, [images, selectedSlug]);

  const slides: LightboxSlide[] = useMemo(
    () =>
      filteredImages.map((img) => ({
        title: img.title,
        category: img.category?.name || 'Gallery',
        caption: img.caption,
        description: img.description,
        imageUrl: img.image_url,
      })),
    [filteredImages],
  );

  const gridColsClass =
    columns === 2
      ? 'md:grid-cols-2'
      : columns === 4
        ? 'md:grid-cols-2 lg:grid-cols-4'
        : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <section id="gallery" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                04 / Gallery
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Captured moments.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter gallery by category"
              className="flex flex-wrap gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedSlug === 'all'}
                onClick={() => {
                  setSelectedSlug('all');
                  setLightboxIndex(null);
                }}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedSlug === 'all'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--btn-on-accent)]'
                    : 'border-[var(--grid-line)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const isSelected = selectedSlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedSlug(cat.slug);
                      setLightboxIndex(null);
                    }}
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--btn-on-accent)]'
                        : 'border-[var(--grid-line)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {filteredImages.length > 0 ? (
          <div className={`grid gap-5 ${gridColsClass}`}>
            {filteredImages.map((img, index) => {
              const spanClass =
                img.layout_span === 'wide'
                  ? 'md:col-span-2'
                  : img.layout_span === 'tall'
                    ? 'md:row-span-2'
                    : '';

              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className={`studio-card group relative flex flex-col overflow-hidden rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${spanClass}`}
                >
                  <div
                    className={`relative w-full overflow-hidden bg-[var(--bg-secondary)] ${
                      img.layout_span === 'tall'
                        ? 'aspect-[3/4] h-full'
                        : img.layout_span === 'wide'
                          ? 'aspect-[16/9]'
                          : 'aspect-[4/3]'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.image_url}
                      alt={img.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 transition group-hover:opacity-95"
                    />
                    <span className="font-mono-label absolute left-3.5 top-3.5 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#F3F5F7] backdrop-blur-md">
                      {img.category?.name || 'Archive'}
                    </span>
                    <span className="absolute right-3.5 top-3.5 rounded-lg border border-white/15 bg-black/50 p-2 text-[#F3F5F7] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                    <div className="absolute bottom-3.5 left-3.5 right-3.5">
                      <h3 className="font-editorial text-base font-bold text-[#F3F5F7]">
                        {img.title}
                      </h3>
                      {(img.caption || img.description) && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-300">
                          {img.caption || img.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="studio-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No published photographs in this category yet.
          </div>
        )}
      </div>

      <LightboxModal
        slides={slides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
