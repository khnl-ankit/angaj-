import { ArrowRight, ArrowUpRight, Compass, MapPin, Sparkles } from 'lucide-react';
import type { PersonalProfile, WebsiteSettings } from '@/types/database';

interface HeroSectionProps {
  profile: PersonalProfile;
  settings: WebsiteSettings;
}

export function HeroSection({ profile, settings }: HeroSectionProps) {
  const portraitSrc =
    profile.portrait_url ||
    settings.profile_photo_url ||
    '/images/portrait-placeholder.jpg';

  return (
    <section
      id="home"
      className="relative flex items-center py-10 sm:py-16 lg:min-h-[calc(100svh-5rem)] lg:py-20"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left: Studio Introduction */}
        <div className="min-w-0 lg:col-span-7">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--grid-line)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
            <span>+2 Student · Aquarist · Explorer</span>
          </div>

          <p className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Hey, I&apos;m {profile.full_name}
          </p>

          <h1 className="font-editorial mt-3 break-words text-[2.2rem] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.75rem]">
            {profile.hero_line_1}{' '}
            <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent-indigo)] bg-clip-text text-transparent">
              {profile.hero_line_2}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {profile.hero_intro}
          </p>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#about"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--btn-on-accent)] shadow-lg transition hover:-translate-y-0.5 hover:opacity-95"
              style={{ boxShadow: 'var(--studio-glow)' }}
            >
              <span>Explore My World</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[var(--border-hover)]"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="h-4 w-4 text-[var(--accent)]" />
            </a>
          </div>

          {/* Minimal Quick Facts Strip */}
          <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[var(--grid-line)] pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>{profile.location}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
              <Compass className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>Aquariums &amp; Animal Care</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-indigo)]" />
              <span>Casual Mobile Legends</span>
            </div>
          </div>
        </div>

        {/* Right: Sleek Studio Portrait Frame */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="relative w-full max-w-[390px]">
            {/* Ambient Rim Light */}
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-[2rem] opacity-60 blur-2xl"
              style={{
                background:
                  'linear-gradient(135deg, rgba(79,209,197,0.28), rgba(129,140,248,0.22))',
              }}
            />

            <div className="studio-card relative overflow-hidden rounded-[1.5rem] p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--bg-secondary)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portraitSrc}
                  alt={`Portrait of ${profile.full_name}`}
                  className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                />

                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F3F5F7] backdrop-blur-md">
                  <div>
                    <p className="font-editorial font-semibold">
                      {profile.full_name}
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Student · Nature &amp; Aquariums
                    </p>
                  </div>
                  <span className="font-mono-label rounded-lg bg-white/10 px-2 py-1 text-[10px] uppercase tracking-wider text-[var(--accent)]">
                    {profile.initials}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
