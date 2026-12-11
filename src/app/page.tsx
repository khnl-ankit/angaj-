import type { Metadata } from 'next';
import { AboutSection } from '@/components/AboutSection';
import { AquariumShowcaseSection } from '@/components/AquariumShowcaseSection';
import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';
import { GallerySection } from '@/components/GallerySection';
import { HeroSection } from '@/components/HeroSection';
import { InterestsSection } from '@/components/InterestsSection';
import { Navbar } from '@/components/Navbar';
import { StudioAura } from '@/components/StudioAura';
import { getPublicPortfolioData } from '@/lib/portfolio-data';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicPortfolioData();
  const title = data.settings.seo_title || data.settings.site_title;
  const description =
    data.settings.seo_description || data.settings.site_description;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
  };
}

export default async function HomePage() {
  const data = await getPublicPortfolioData();

  return (
    <div className="relative min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <StudioAura />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:border focus:border-[var(--accent)] focus:bg-[var(--bg-card)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      <Navbar
        initials={data.settings.initials || data.profile.initials}
        ownerName={data.profile.full_name}
      />

      <main id="main-content" className="relative z-10">
        <HeroSection profile={data.profile} settings={data.settings} />
        <AboutSection profile={data.profile} education={data.education} />
        <InterestsSection
          interests={data.interests}
          fishSpecies={data.fishSpecies}
          aquariums={data.aquariums}
          pets={data.pets}
        />
        <AquariumShowcaseSection
          aquariums={data.aquariums}
          fishSpecies={data.fishSpecies}
        />
        <GallerySection
          categories={data.categories}
          images={data.gallery}
          columns={data.settings.gallery_columns}
        />
        <ContactSection
          contactEmail={data.settings.contact_email}
          socialLinks={data.socialLinks}
        />
      </main>

      <Footer
        profile={data.profile}
        settings={data.settings}
        socialLinks={data.socialLinks}
      />
    </div>
  );
}
