'use client';

import { Fish, Gamepad2, PawPrint, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type {
  AquariumEntry,
  FishSpecies,
  InterestCategory,
  InterestEntry,
  PetEntry,
} from '@/types/database';
import { Reveal } from './Reveal';

interface InterestsSectionProps {
  interests: InterestEntry[];
  fishSpecies: FishSpecies[];
  aquariums: AquariumEntry[];
  pets: PetEntry[];
}

const TAB_CONFIG: {
  id: InterestCategory;
  label: string;
  icon: typeof Fish;
  badge: string;
}[] = [
  { id: 'aquarium', label: 'Aquarium & Fish', icon: Fish, badge: 'Primary' },
  { id: 'pets', label: 'Animals & Pets', icon: PawPrint, badge: 'Care' },
  { id: 'gaming', label: 'Mobile Legends', icon: Gamepad2, badge: 'Hobby' },
];

export function InterestsSection({
  interests,
  fishSpecies,
  aquariums,
  pets,
}: InterestsSectionProps) {
  const [activeTab, setActiveTab] = useState<InterestCategory>('aquarium');

  const activeInterest =
    interests.find((i) => i.category === activeTab) ?? interests[0];
  const extraInterests = interests.filter((i) => i.category === 'other');

  return (
    <section id="interests" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                02 / Things I Love
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Passions &amp; everyday hobbies.
              </h2>
            </div>

            {/* Interactive Segmented Control */}
            <div
              role="tablist"
              aria-label="Interests categories"
              className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] p-1.5"
            >
              {TAB_CONFIG.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[var(--bg-card)] text-[var(--accent)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Active Interest Studio Feature Card */}
        <Reveal delayMs={80}>
          <div className="studio-card overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
            {activeTab === 'aquarium' && (
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-6">
                  <span className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                    Aquarium Keeping
                  </span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {activeInterest?.title || 'Aquarium & Fish Keeping'}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {activeInterest?.description}
                  </p>

                  {activeInterest?.highlights &&
                    activeInterest.highlights.length > 0 && (
                      <ul className="mt-6 space-y-2.5">
                        {activeInterest.highlights.map((h, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/70 px-4 py-2.5 text-sm text-[var(--text-primary)]"
                          >
                            <span className="font-mono-label mt-0.5 text-xs text-[var(--accent)]">
                              0{idx + 1}
                            </span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] p-3.5">
                      <span className="font-mono-label text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                        Species Kept
                      </span>
                      <p className="font-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
                        {String(fishSpecies.length).padStart(2, '0')}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] p-3.5">
                      <span className="font-mono-label text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                        Tank Setups
                      </span>
                      <p className="font-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
                        {String(aquariums.length).padStart(2, '0')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          activeInterest?.image_url ||
                          aquariums[0]?.image_url ||
                          '/images/aquarium-showcase.jpg'
                        }
                        alt={activeInterest?.title || 'Freshwater planted aquarium'}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pets' && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 border-b border-[var(--grid-line)] pb-6 md:flex-row md:items-end">
                  <div>
                    <span className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                      Animals &amp; Companions
                    </span>
                    <h3 className="font-editorial mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                      {activeInterest?.title || 'Animals & Pet Care'}
                    </h3>
                  </div>
                  <p className="max-w-lg text-sm text-[var(--text-secondary)]">
                    {activeInterest?.description}
                  </p>
                </div>

                {pets.length > 0 ? (
                  <div className="grid gap-5 md:grid-cols-2">
                    {pets.map((pet) => (
                      <article
                        key={pet.id}
                        className="rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/80 p-5"
                      >
                        {pet.image_url && (
                          <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl border border-[var(--grid-line)]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={pet.image_url}
                              alt={pet.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                            {pet.name}
                          </h4>
                          <span className="font-mono-label rounded-lg bg-[var(--bg-card)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--accent)]">
                            {pet.species_type}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {pet.description}
                        </p>
                        {(pet.story || pet.care_notes) && (
                          <p className="mt-3 border-t border-[var(--grid-line)] pt-3 text-xs text-[var(--text-secondary)]">
                            {pet.story || pet.care_notes}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Add pet profiles, care stories, and photos from `/admin`.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'gaming' && (
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[var(--accent-indigo)]">
                    Personal Hobby
                  </span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {activeInterest?.title || 'Mobile Legends'}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {activeInterest?.description}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/80 p-5">
                    <span className="font-mono-label block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Favourite Moments &amp; Notes
                    </span>
                    <ul className="mt-4 space-y-2.5">
                      {(activeInterest?.highlights || []).map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-indigo)]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {/* Optional Extra Interests Managed via CMS */}
        {extraInterests.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {extraInterests.map((extra) => (
              <Reveal key={extra.id}>
                <article className="studio-card h-full rounded-2xl p-5">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--accent)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span className="font-mono-label uppercase tracking-wider">
                      {extra.subtitle || 'Exploration'}
                    </span>
                  </div>
                  <h4 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                    {extra.title}
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {extra.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
