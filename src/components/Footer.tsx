import { ArrowUp } from 'lucide-react';
import type { PersonalProfile, SocialLink, WebsiteSettings } from '@/types/database';

interface FooterProps {
  profile: PersonalProfile;
  settings: WebsiteSettings;
  socialLinks: SocialLink[];
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ profile, settings, socialLinks }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-[var(--grid-line)] bg-[var(--bg-secondary)]/50 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--grid-line)] pb-8 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--grid-line)] bg-[var(--bg-card)] font-editorial text-xs font-bold text-[var(--accent)]">
                {settings.initials || profile.initials}
              </span>
              <span className="font-editorial text-sm font-semibold text-[var(--text-primary)]">
                {profile.full_name}
              </span>
            </div>
            <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
              {profile.hero_intro}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
            <a href="#home" className="hover:text-[var(--text-primary)]">
              Home
            </a>
            <a href="#about" className="hover:text-[var(--text-primary)]">
              About
            </a>
            <a href="#interests" className="hover:text-[var(--text-primary)]">
              Interests
            </a>
            <a href="#underwater-world" className="hover:text-[var(--text-primary)]">
              Aquarium
            </a>
            <a href="#gallery" className="hover:text-[var(--text-primary)]">
              Gallery
            </a>
            <a href="#contact" className="hover:text-[var(--text-primary)]">
              Contact
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <p>
            &copy; {CURRENT_YEAR} {profile.full_name}. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#home"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5 text-[var(--accent)]" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
