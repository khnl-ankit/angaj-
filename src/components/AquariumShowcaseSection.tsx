'use client';

import { Droplets, Expand, Fish, SunMedium, Waves } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AquariumEntry, FishSpecies } from '@/types/database';
import { LightboxModal, type LightboxSlide } from './LightboxModal';
import { Reveal } from './Reveal';

interface AquariumShowcaseSectionProps {
  aquariums: AquariumEntry[];
  fishSpecies: FishSpecies[];
}

export function AquariumShowcaseSection({
  aquariums,
  fishSpecies,
}: AquariumShowcaseSectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const slides: LightboxSlide[] = useMemo(() => {
    const aqSlides: LightboxSlide[] = aquariums
      .filter((a) => Boolean(a.image_url))
      .map((a) => ({
        title: a.title,
        category: 'Aquarium Setup',
        caption: a.tank_specs || a.aquascape_notes,
        description: a.experience_story,
        imageUrl: a.image_url as string,
      }));

    const fishSlides: LightboxSlide[] = fishSpecies
      .filter((f) => Boolean(f.image_url))
      .map((f) => ({
        title: f.common_name,
        category: f.scientific_name || 'Freshwater Species',
        caption: f.care_info,
        description: f.description,
        imageUrl: f.image_url as string,
      }));

    return [...aqSlides, ...fishSlides];
  }, [aquariums, fishSpecies]);

  const openSlide = (title: string, imageUrl: string | null) => {
    if (!imageUrl) return;
    const idx = slides.findIndex(
      (s) => s.title === title && s.imageUrl === imageUrl,
    );
    if (idx >= 0) setLightboxIndex(idx);
  };

  return (
    <section id="underwater-world" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                03 / The Underwater World
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Aquarium setups &amp; freshwater species.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--text-secondary)]">
              Click any aquarium photograph or fish species card to inspect
              full-screen. Managed live through the private CMS.
            </p>
          </div>
        </Reveal>

        {/* Aquarium Setup Cards */}
        <div className="space-y-8">
          {aquariums.map((aq, index) => (
            <Reveal key={aq.id} delayMs={index * 60}>
              <article className="studio-card overflow-hidden rounded-3xl p-4 sm:p-6">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    {aq.image_url ? (
                      <button
                        type="button"
                        onClick={() => openSlide(aq.title, aq.image_url)}
                        className="group relative block w-full overflow-hidden rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={aq.image_url}
                            alt={aq.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                          />
                        </div>
                        <span className="font-mono-label absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/60 px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#F3F5F7] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                          <Expand className="h-3 w-3 text-[var(--accent)]" />
                          Expand
                        </span>
                      </button>
                    ) : (
                      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-sm text-[var(--text-secondary)]">
                        Upload aquarium photography via /admin
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 px-1 lg:col-span-5">
                    <span className="font-mono-label inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[var(--accent)]">
                      <Waves className="h-3.5 w-3.5" />
                      Setup 0{index + 1}
                    </span>

                    <h3 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                      {aq.title}
                    </h3>

                    {aq.experience_story && (
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {aq.experience_story}
                      </p>
                    )}

                    <div className="grid gap-2.5 pt-1">
                      {aq.tank_specs && (
                        <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/80 px-3.5 py-2.5 text-xs">
                          <span className="flex shrink-0 items-center gap-2 text-[var(--text-secondary)]">
                            <Fish className="h-3.5 w-3.5 text-[var(--accent)]" />
                            Tank
                          </span>
                          <span className="min-w-0 break-words text-right font-medium text-[var(--text-primary)]">
                            {aq.tank_specs}
                          </span>
                        </div>
                      )}
                      {aq.lighting && (
                        <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/80 px-3.5 py-2.5 text-xs">
                          <span className="flex shrink-0 items-center gap-2 text-[var(--text-secondary)]">
                            <SunMedium className="h-3.5 w-3.5 text-[var(--accent)]" />
                            Lighting
                          </span>
                          <span className="min-w-0 break-words text-right font-medium text-[var(--text-primary)]">
                            {aq.lighting}
                          </span>
                        </div>
                      )}
                      {aq.filtration && (
                        <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/80 px-3.5 py-2.5 text-xs">
                          <span className="flex shrink-0 items-center gap-2 text-[var(--text-secondary)]">
                            <Droplets className="h-3.5 w-3.5 text-[var(--accent)]" />
                            Filtration
                          </span>
                          <span className="min-w-0 break-words text-right font-medium text-[var(--text-primary)]">
                            {aq.filtration}
                          </span>
                        </div>
                      )}
                    </div>

                    {aq.aquascape_notes && (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {aq.aquascape_notes}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Freshwater Fish Species Cards */}
        {fishSpecies.length > 0 && (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fishSpecies.map((fish, idx) => (
              <Reveal key={fish.id} delayMs={idx * 50}>
                <article className="studio-card flex h-full flex-col justify-between overflow-hidden rounded-2xl">
                  <div>
                    {fish.image_url && (
                      <button
                        type="button"
                        onClick={() => openSlide(fish.common_name, fish.image_url)}
                        className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-secondary)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={fish.image_url}
                          alt={fish.common_name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                        />
                      </button>
                    )}
                    <div className="p-5">
                      {fish.scientific_name && (
                        <p className="font-mono-label text-[11px] italic text-[var(--accent)]">
                          {fish.scientific_name}
                        </p>
                      )}
                      <h4 className="font-editorial mt-1 text-lg font-bold text-[var(--text-primary)]">
                        {fish.common_name}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {fish.description}
                      </p>
                      {fish.care_info && (
                        <p className="mt-3 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/70 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {fish.care_info}
                        </p>
                      )}
                    </div>
                  </div>

                  {(fish.tank_zone || fish.temperament) && (
                    <div className="flex items-center justify-between border-t border-[var(--grid-line)] px-5 py-3 text-[11px] font-medium text-[var(--text-secondary)]">
                      <span>{fish.tank_zone || 'Freshwater'}</span>
                      <span className="text-[var(--accent)]">
                        {fish.temperament || 'Community'}
                      </span>
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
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
