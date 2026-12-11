import { BookOpen, Compass, GraduationCap, Heart, Sparkles } from 'lucide-react';
import type { EducationEntry, PersonalProfile } from '@/types/database';
import { Reveal } from './Reveal';

interface AboutSectionProps {
  profile: PersonalProfile;
  education: EducationEntry[];
}

export function AboutSection({ profile, education }: AboutSectionProps) {
  return (
    <section id="about" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                01 / About Me
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                A little about me.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {profile.bio_intro}
            </p>
          </div>
        </Reveal>

        {/* Studio Bento Grid */}
        <div className="grid gap-5 md:grid-cols-12">
          {/* Card 1: Personal Background (Wide) */}
          <Reveal className="md:col-span-7">
            <article className="studio-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7">
              <div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-[var(--accent)]">
                  <BookOpen className="h-4 w-4" />
                </div>
                <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
                  Personal Story &amp; Curiosity
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {profile.personal_background}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[var(--grid-line)] pt-4 text-xs text-[var(--text-secondary)]">
                <span className="font-mono-label uppercase tracking-wider">
                  Background
                </span>
                <span className="text-[var(--accent)]">{profile.location}</span>
              </div>
            </article>
          </Reveal>

          {/* Card 2: Education (+2) */}
          <Reveal delayMs={80} className="md:col-span-5">
            <article className="studio-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7">
              <div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-[var(--accent-indigo)]">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
                  Current Education
                </h3>
                <div className="mt-4 space-y-4">
                  {education.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/70 p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-editorial text-base font-semibold text-[var(--text-primary)]">
                          {edu.level}
                        </p>
                        {edu.period && (
                          <span className="font-mono-label text-[11px] text-[var(--accent)]">
                            {edu.period}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                        {edu.institution}
                        {edu.stream ? ` · ${edu.stream}` : ''}
                      </p>
                      {edu.description && (
                        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </Reveal>

          {/* Card 3: Hobbies */}
          <Reveal delayMs={120} className="md:col-span-4">
            <article className="studio-card h-full rounded-2xl p-6">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-[var(--accent)]">
                <Compass className="h-4 w-4" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                Hobbies &amp; Focus
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.hobbies_summary}
              </p>
            </article>
          </Reveal>

          {/* Card 4: Personality */}
          <Reveal delayMs={160} className="md:col-span-4">
            <article className="studio-card h-full rounded-2xl p-6">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-[var(--accent-indigo)]">
                <Heart className="h-4 w-4" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                Personality
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.personality_summary}
              </p>
            </article>
          </Reveal>

          {/* Card 5: Future Ambitions */}
          <Reveal delayMs={200} className="md:col-span-4">
            <article className="studio-card h-full rounded-2xl p-6">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] text-[var(--accent)]">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                Future Ambitions
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.ambitions_summary}
              </p>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
