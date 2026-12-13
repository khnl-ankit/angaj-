'use client';

import {
  Clock,
  Fish,
  FolderKanban,
  Heart,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  PawPrint,
  RotateCcw,
  Settings,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { AquariumManagerTab, PetManagerTab } from './AquariumPetTab';
import {
  AboutManagerTab,
  InterestsManagerTab,
  MessagesInboxTab,
  SettingsManagerTab,
} from './ContentSettingsTab';
import { GalleryManagerTab } from './GalleryManagerTab';
import { PhotoManagerTab } from './PhotoManagerTab';
import type { AdminBootstrapData, AdminTabId } from './adminTypes';

interface AdminDashboardProps {
  adminEmail: string;
  adminName: string;
}

const SIDEBAR_ITEMS: {
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'photos', label: 'Photo Manager', icon: ImagePlus },
  { id: 'gallery', label: 'Gallery Manager', icon: FolderKanban },
  { id: 'aquarium', label: 'Aquarium & Fish', icon: Fish },
  { id: 'pets', label: 'Pet Management', icon: PawPrint },
  { id: 'about', label: 'About Me', icon: UserCheck },
  { id: 'interests', label: 'Interests', icon: Heart },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'messages', label: 'Messages', icon: Mail },
];

const IDLE_TIMEOUT_SECONDS = 60; // 1 minute

function formatCountdown(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AdminDashboard({
  adminEmail,
  adminName,
}: AdminDashboardProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<AdminBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [remainingSeconds, setRemainingSeconds] = useState(IDLE_TIMEOUT_SECONDS);
  const deadlineRef = useRef<number>(0);
  const loggingOutRef = useRef(false);
  const lastActivityRef = useRef<number>(0);

  const performLogout = useCallback(
    async (timedOut = false) => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        await supabase.auth.signOut().catch(() => {});
      }
      router.replace(timedOut ? '/dada/login?reason=timeout' : '/dada/login');
      router.refresh();
    },
    [router],
  );

  const resetIdleTimer = useCallback(() => {
    const now = Date.now();
    if (now - lastActivityRef.current < 800) return;
    lastActivityRef.current = now;
    deadlineRef.current = now + IDLE_TIMEOUT_SECONDS * 1000;
    setRemainingSeconds(IDLE_TIMEOUT_SECONDS);
  }, []);

  useEffect(() => {
    const now = Date.now();
    deadlineRef.current = now + IDLE_TIMEOUT_SECONDS * 1000;
    lastActivityRef.current = now;

    const activityEvents = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
      'mousemove',
    ] as const;

    activityEvents.forEach((ev) =>
      window.addEventListener(ev, resetIdleTimer, { passive: true }),
    );

    const intervalId = window.setInterval(() => {
      const left = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );
      setRemainingSeconds(left);
      if (left <= 0) {
        window.clearInterval(intervalId);
        void performLogout(true);
      }
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
      activityEvents.forEach((ev) =>
        window.removeEventListener(ev, resetIdleTimer),
      );
    };
  }, [performLogout, resetIdleTimer]);

  const handleLogout = () => performLogout(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/bootstrap', { cache: 'no-store' });
        if (!res.ok) {
          if (!cancelled) {
            setErrorMsg('Failed to load administrator data.');
            setLoading(false);
          }
          return;
        }
        const json = (await res.json()) as AdminBootstrapData;
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setErrorMsg('Network error while loading administrator data.');
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const publishedPhotos =
    data?.gallery.filter((g) => g.status === 'published').length ?? 0;
  const draftPhotos =
    data?.gallery.filter((g) => g.status === 'draft').length ?? 0;
  const unreadMessages =
    data?.messages.filter((m) => !m.is_read).length ?? 0;
  const isFinalMinute = remainingSeconds <= 15;
  const formattedCountdown = formatCountdown(remainingSeconds);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] lg:grid lg:grid-cols-[260px_1fr]">
      {/* Mobile Top Bar */}
      <div className="editorial-grid-border flex items-center justify-between gap-2 border-b bg-[var(--bg-secondary)] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-label="Toggle admin navigation"
            className="editorial-grid-border border p-2"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
          <span className="font-editorial text-base font-bold">
            Portfolio CMS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            title="Auto logout after 1 minute of inactivity"
            aria-live="polite"
            className={`editorial-grid-border font-mono-label inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[11px] tabular-nums ${
              isFinalMinute
                ? 'border-amber-400/60 bg-amber-950/30 text-amber-300'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{formattedCountdown}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="editorial-grid-border border p-2"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            )}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`editorial-grid-border border-r bg-[var(--bg-secondary)] ${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:flex lg:min-h-screen lg:flex-col lg:justify-between`}
      >
        <div>
          <div className="editorial-grid-border hidden border-b px-6 py-5 lg:block">
            <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Private CMS
            </span>
            <h1 className="font-editorial mt-1 text-lg font-bold text-[var(--text-primary)]">
              {adminName}
            </h1>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {adminEmail}
            </p>
          </div>

          <nav aria-label="Admin navigation" className="p-3">
            <ul className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition ${
                        isActive
                          ? 'border-l-2 border-[var(--accent)] bg-[var(--bg-card)] font-semibold text-[var(--accent)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/60 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'messages' && unreadMessages > 0 && (
                        <span className="font-mono-label bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--btn-on-accent)]">
                          {unreadMessages}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="editorial-grid-border space-y-2 border-t p-4">
          <button
            type="button"
            onClick={toggleTheme}
            className="editorial-grid-border font-mono-label hidden w-full items-center justify-center gap-2 border bg-[var(--bg-card)] py-2 text-xs uppercase tracking-wider text-[var(--text-primary)] lg:flex"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[var(--accent)]" /> Light Theme
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[var(--accent)]" /> Dark Theme
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="editorial-grid-border font-mono-label flex w-full items-center justify-center gap-2 border py-2.5 text-xs uppercase tracking-wider text-rose-400 transition hover:border-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="p-5 sm:p-8 lg:p-10">
        {/* Top-Right Auto-Logout Countdown Pill (Desktop) */}
        <div className="mb-6 hidden items-center justify-end lg:flex">
          <div
            aria-live="polite"
            className={`editorial-grid-border font-mono-label inline-flex items-center gap-2.5 border px-3.5 py-2 text-xs tabular-nums ${
              isFinalMinute
                ? 'border-amber-400/60 bg-amber-950/30 text-amber-300'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            <Clock
              className={`h-3.5 w-3.5 ${
                isFinalMinute ? 'text-amber-300' : 'text-[var(--accent)]'
              }`}
            />
            <span>
              Auto logout in{' '}
              <strong className="font-semibold text-[var(--text-primary)]">
                {formattedCountdown}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => {
                lastActivityRef.current = 0;
                resetIdleTimer();
              }}
              title="Reset 1-minute countdown"
              aria-label="Reset 1-minute auto-logout countdown"
              className="editorial-grid-border ml-1 border-l pl-2.5 text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="editorial-surface p-10 text-center text-sm text-[var(--text-secondary)]">
            Loading CMS workspace...
          </div>
        ) : errorMsg || !data ? (
          <div className="editorial-surface p-10 text-center text-sm text-rose-400">
            {errorMsg || 'Unable to load dashboard.'}
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                    Dashboard
                  </span>
                  <h2 className="font-editorial mt-1 text-3xl font-bold text-[var(--text-primary)]">
                    Overview
                  </h2>
                </div>

                {/* Metrics Grid */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="editorial-surface p-5">
                    <span className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Total Uploaded Photos
                    </span>
                    <p className="font-editorial mt-2 text-3xl font-bold text-[var(--text-primary)]">
                      {data.gallery.length}
                    </p>
                  </div>
                  <div className="editorial-surface p-5">
                    <span className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Published Photos
                    </span>
                    <p className="font-editorial mt-2 text-3xl font-bold text-[var(--accent)]">
                      {publishedPhotos}
                    </p>
                  </div>
                  <div className="editorial-surface p-5">
                    <span className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Draft Photos
                    </span>
                    <p className="font-editorial mt-2 text-3xl font-bold text-[var(--text-primary)]">
                      {draftPhotos}
                    </p>
                  </div>
                  <div className="editorial-surface p-5">
                    <span className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Gallery Categories
                    </span>
                    <p className="font-editorial mt-2 text-3xl font-bold text-[var(--text-primary)]">
                      {data.categories.length}
                    </p>
                  </div>
                </div>

                {/* Recent Uploads & Recently Edited Content */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="editorial-surface p-5">
                    <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                      Recent Uploads
                    </h3>
                    {data.gallery.length === 0 ? (
                      <p className="mt-3 text-sm text-[var(--text-secondary)]">
                        No uploaded photographs yet. Use Photo Manager to add
                        images.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {data.gallery.slice(0, 5).map((img) => (
                          <li
                            key={img.id}
                            className="editorial-grid-border flex items-center justify-between border-b pb-2.5 last:border-b-0"
                          >
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={img.image_url}
                                alt={img.title}
                                className="h-10 w-14 object-cover"
                              />
                              <div>
                                <p className="text-sm font-medium text-[var(--text-primary)]">
                                  {img.title}
                                </p>
                                <p className="text-xs text-[var(--text-secondary)]">
                                  {img.category?.name || 'Archive'}
                                </p>
                              </div>
                            </div>
                            <span className="font-mono-label text-[10px] uppercase text-[var(--accent)]">
                              {img.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="editorial-surface p-5">
                    <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                      Recently Edited Content
                    </h3>
                    <ul className="mt-4 divide-y divide-[var(--grid-line)] text-sm">
                      {data.profile && (
                        <li className="flex justify-between py-2.5">
                          <span className="text-[var(--text-primary)]">
                            Personal Profile ({data.profile.full_name})
                          </span>
                          <span className="font-mono-label text-xs text-[var(--text-secondary)]">
                            {data.profile.updated_at
                              ? new Date(data.profile.updated_at).toLocaleDateString()
                              : 'Active'}
                          </span>
                        </li>
                      )}
                      {data.aquariums.slice(0, 2).map((aq) => (
                        <li key={aq.id} className="flex justify-between py-2.5">
                          <span className="text-[var(--text-primary)]">
                            Aquarium: {aq.title}
                          </span>
                          <span className="font-mono-label text-xs text-[var(--text-secondary)]">
                            {aq.is_published ? 'Published' : 'Draft'}
                          </span>
                        </li>
                      ))}
                      {data.fishSpecies.slice(0, 2).map((f) => (
                        <li key={f.id} className="flex justify-between py-2.5">
                          <span className="text-[var(--text-primary)]">
                            Species: {f.common_name}
                          </span>
                          <span className="font-mono-label text-xs text-[var(--text-secondary)]">
                            {f.is_published ? 'Published' : 'Draft'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'photos' && (
              <PhotoManagerTab
                categories={data.categories}
                onUploaded={(item) =>
                  setData((prev) =>
                    prev ? { ...prev, gallery: [item, ...prev.gallery] } : prev,
                  )
                }
              />
            )}

            {activeTab === 'gallery' && (
              <GalleryManagerTab
                categories={data.categories}
                images={data.gallery}
                onChangeImages={(gallery) =>
                  setData((prev) => (prev ? { ...prev, gallery } : prev))
                }
              />
            )}

            {activeTab === 'aquarium' && (
              <AquariumManagerTab
                aquariums={data.aquariums}
                fishSpecies={data.fishSpecies}
                onChangeAquariums={(aquariums) =>
                  setData((prev) => (prev ? { ...prev, aquariums } : prev))
                }
                onChangeFish={(fishSpecies) =>
                  setData((prev) => (prev ? { ...prev, fishSpecies } : prev))
                }
              />
            )}

            {activeTab === 'pets' && (
              <PetManagerTab
                pets={data.pets}
                onChangePets={(pets) =>
                  setData((prev) => (prev ? { ...prev, pets } : prev))
                }
              />
            )}

            {activeTab === 'about' && (
              <AboutManagerTab
                profile={data.profile}
                education={data.education}
                onChangeProfile={(profile) =>
                  setData((prev) => (prev ? { ...prev, profile } : prev))
                }
                onChangeEducation={(education) =>
                  setData((prev) => (prev ? { ...prev, education } : prev))
                }
              />
            )}

            {activeTab === 'interests' && (
              <InterestsManagerTab
                interests={data.interests}
                onChangeInterests={(interests) =>
                  setData((prev) => (prev ? { ...prev, interests } : prev))
                }
              />
            )}

            {activeTab === 'settings' && (
              <SettingsManagerTab
                settings={data.settings}
                socialLinks={data.socialLinks}
                onChangeSettings={(settings) =>
                  setData((prev) => (prev ? { ...prev, settings } : prev))
                }
                onChangeSocialLinks={(socialLinks) =>
                  setData((prev) => (prev ? { ...prev, socialLinks } : prev))
                }
              />
            )}

            {activeTab === 'messages' && (
              <MessagesInboxTab
                messages={data.messages}
                onChangeMessages={(messages) =>
                  setData((prev) => (prev ? { ...prev, messages } : prev))
                }
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
