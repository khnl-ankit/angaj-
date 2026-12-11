'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect } from 'react';

export interface LightboxSlide {
  title: string;
  category?: string | null;
  caption?: string | null;
  description?: string | null;
  imageUrl: string;
}

interface LightboxModalProps {
  slides: LightboxSlide[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  slides,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % slides.length);
      }
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, slides.length, onClose, onChangeIndex]);

  if (activeIndex === null || !slides[activeIndex]) return null;
  const slide = slides[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={slide.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 backdrop-blur-md"
      style={{ backgroundColor: 'var(--overlay-scrim)' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-card)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--grid-line)] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            {slide.category && (
              <span className="font-mono-label rounded-lg bg-[var(--bg-secondary)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--accent)]">
                {slide.category}
              </span>
            )}
            <h3 className="font-editorial text-base font-bold text-[var(--text-primary)] sm:text-lg">
              {slide.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--grid-line)] text-[var(--text-primary)] transition hover:border-[var(--border-hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative flex max-h-[70vh] min-h-[320px] items-center justify-center overflow-hidden bg-[var(--bg-main)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.imageUrl}
            alt={slide.title}
            className="max-h-[70vh] w-full object-contain"
          />
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + slides.length) % slides.length)
                }
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-xl border border-white/15 bg-black/60 p-2.5 text-[#F3F5F7] backdrop-blur-md transition hover:bg-black/80"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % slides.length)}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl border border-white/15 bg-black/60 p-2.5 text-[#F3F5F7] backdrop-blur-md transition hover:bg-black/80"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--grid-line)] px-5 py-3.5 text-xs sm:text-sm">
          <p className="text-[var(--text-secondary)]">
            {slide.caption || slide.description || 'Gallery photograph'}
          </p>
          <span className="font-mono-label text-xs text-[var(--accent)]">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(slides.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
}
