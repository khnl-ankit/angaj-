'use client';

import { Check, Mail, Plus, Trash2, Upload } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type {
  ContactMessage,
  EducationEntry,
  InterestCategory,
  InterestEntry,
  PersonalProfile,
  SocialLink,
  ThemeMode,
  WebsiteSettings,
} from '@/types/database';
import { uploadImageWithProgress, validateImageFile } from './adminTypes';

/* -------------------------------------------------------------------------- */
/* ABOUT ME & EDUCATION MANAGER                                               */
/* -------------------------------------------------------------------------- */

export function AboutManagerTab({
  profile,
  education,
  onChangeProfile,
  onChangeEducation,
}: {
  profile: PersonalProfile | null;
  education: EducationEntry[];
  onChangeProfile: (next: PersonalProfile) => void;
  onChangeEducation: (next: EducationEntry[]) => void;
}) {
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    initials: profile?.initials || 'YN',
    hero_line_1: profile?.hero_line_1 || 'CURIOUS BY NATURE.',
    hero_line_2: profile?.hero_line_2 || 'ALWAYS EXPLORING.',
    hero_intro: profile?.hero_intro || '',
    location: profile?.location || '',
    bio_intro: profile?.bio_intro || '',
    personal_background: profile?.personal_background || '',
    hobbies_summary: profile?.hobbies_summary || '',
    personality_summary: profile?.personality_summary || '',
    ambitions_summary: profile?.ambitions_summary || '',
    portrait_url: profile?.portrait_url || '',
    portrait_storage_path: profile?.portrait_storage_path || '',
  });
  const [eduLevel, setEduLevel] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduStream, setEduStream] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');
  const [eduDesc, setEduDesc] = useState('');
  const [feedback, setFeedback] = useState('');

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/content', {
      method: profile?.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        profile?.id
          ? { table: 'personal_profile', id: profile.id, data: form }
          : { table: 'personal_profile', data: { ...form, is_published: true } },
      ),
    });
    if (res.ok) {
      const { item } = (await res.json()) as { item: PersonalProfile };
      onChangeProfile(item);
      setFeedback('Biography & hero saved.');
    } else {
      setFeedback('Could not save profile.');
    }
  };

  const uploadPortrait = async (file: File) => {
    const err = validateImageFile(file);
    if (err) {
      setFeedback(err);
      return;
    }
    const { publicUrl, storagePath } = await uploadImageWithProgress(
      file,
      'portraits',
    );
    setForm((prev) => ({
      ...prev,
      portrait_url: publicUrl,
      portrait_storage_path: storagePath,
    }));
    setFeedback('Portrait uploaded. Click Save Profile to publish.');
  };

  const addEducation = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'education_entries',
        data: {
          level: eduLevel,
          institution: eduInstitution,
          stream: eduStream || null,
          period: eduPeriod || null,
          description: eduDesc || null,
          is_published: true,
        },
      }),
    });
    if (res.ok) {
      const { item } = (await res.json()) as { item: EducationEntry };
      onChangeEducation([...education, item]);
      setEduLevel('');
      setEduInstitution('');
      setEduStream('');
      setEduPeriod('');
      setEduDesc('');
      setFeedback('Education entry added.');
    }
  };

  const deleteEducation = async (id: string) => {
    const res = await fetch('/api/admin/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'education_entries', id }),
    });
    if (res.ok) {
      onChangeEducation(education.filter((e) => e.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            About Me &amp; Hero Biography
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Edit hero headlines, portrait photograph, biography, hobbies,
            ambitions, and education.
          </p>
        </div>
        {feedback && (
          <span className="font-mono-label text-xs text-[var(--accent)]">
            {feedback}
          </span>
        )}
      </div>

      <form onSubmit={saveProfile} className="editorial-surface space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Full Name
            </label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Initials
            </label>
            <input
              required
              value={form.initials}
              onChange={(e) => setForm({ ...form, initials: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Location
            </label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Hero Line 1
            </label>
            <input
              value={form.hero_line_1}
              onChange={(e) => setForm({ ...form, hero_line_1: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Hero Line 2
            </label>
            <input
              value={form.hero_line_2}
              onChange={(e) => setForm({ ...form, hero_line_2: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
            Hero Short Introduction
          </label>
          <input
            value={form.hero_intro}
            onChange={(e) => setForm({ ...form, hero_intro: e.target.value })}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="editorial-grid-border font-mono-label inline-flex cursor-pointer items-center gap-2 border bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)]">
            <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Upload Hero Portrait</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadPortrait(f);
              }}
            />
          </label>
          {form.portrait_url && (
            <span className="font-mono-label truncate text-xs text-[var(--text-secondary)]">
              Portrait ready
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              About Intro
            </label>
            <textarea
              rows={3}
              value={form.bio_intro}
              onChange={(e) => setForm({ ...form, bio_intro: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Personal Background
            </label>
            <textarea
              rows={3}
              value={form.personal_background}
              onChange={(e) =>
                setForm({ ...form, personal_background: e.target.value })
              }
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Hobbies Summary
            </label>
            <textarea
              rows={3}
              value={form.hobbies_summary}
              onChange={(e) =>
                setForm({ ...form, hobbies_summary: e.target.value })
              }
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Personality
            </label>
            <textarea
              rows={3}
              value={form.personality_summary}
              onChange={(e) =>
                setForm({ ...form, personality_summary: e.target.value })
              }
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
            Future Ambitions
          </label>
          <textarea
            rows={2}
            value={form.ambitions_summary}
            onChange={(e) =>
              setForm({ ...form, ambitions_summary: e.target.value })
            }
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <button
          type="submit"
          className="font-mono-label border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
        >
          Save Profile &amp; About Me
        </button>
      </form>

      {/* Education Entries */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={addEducation}
          className="editorial-surface space-y-3 p-5 lg:col-span-5"
        >
          <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
            Add Education
          </h3>
          <input
            required
            placeholder="Level (e.g., +2 Higher Secondary)"
            value={eduLevel}
            onChange={(e) => setEduLevel(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <input
            required
            placeholder="Institution name"
            value={eduInstitution}
            onChange={(e) => setEduInstitution(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Stream"
              value={eduStream}
              onChange={(e) => setEduStream(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <input
              placeholder="Period"
              value={eduPeriod}
              onChange={(e) => setEduPeriod(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Short note"
            value={eduDesc}
            onChange={(e) => setEduDesc(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <button
            type="submit"
            className="font-mono-label inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Education
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="editorial-surface flex items-center justify-between p-4"
            >
              <div>
                <h4 className="font-editorial text-base font-bold text-[var(--text-primary)]">
                  {edu.level}
                </h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  {edu.institution} {edu.stream ? `· ${edu.stream}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteEducation(edu.id)}
                className="editorial-grid-border border p-1.5 text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* INTERESTS MANAGER (Aquarium, Pets, Gaming, Other)                          */
/* -------------------------------------------------------------------------- */

export function InterestsManagerTab({
  interests,
  onChangeInterests,
}: {
  interests: InterestEntry[];
  onChangeInterests: (next: InterestEntry[]) => void;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const [category, setCategory] = useState<InterestCategory>('aquarium');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const reset = () => {
    setEditId(null);
    setCategory('aquarium');
    setTitle('');
    setSubtitle('');
    setDescription('');
    setHighlightsText('');
    setImageUrl(null);
    setStoragePath(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      category,
      title,
      subtitle: subtitle || null,
      description,
      highlights,
      image_url: imageUrl,
      storage_path: storagePath,
      is_published: true,
    };

    const res = await fetch('/api/admin/content', {
      method: editId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        editId
          ? { table: 'interests', id: editId, data: payload }
          : { table: 'interests', data: payload },
      ),
    });

    if (res.ok) {
      const { item } = (await res.json()) as { item: InterestEntry };
      if (editId) {
        onChangeInterests(interests.map((i) => (i.id === editId ? item : i)));
      } else {
        onChangeInterests([...interests, item]);
      }
      reset();
      setFeedback('Interest saved.');
    }
  };

  const deleteInterest = async (id: string) => {
    const res = await fetch('/api/admin/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'interests', id }),
    });
    if (res.ok) {
      onChangeInterests(interests.filter((i) => i.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Interests &amp; Hobbies
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage Aquarium &amp; Fish, Animals &amp; Pets, and Mobile Legends hobby
            sections.
          </p>
        </div>
        {feedback && (
          <span className="font-mono-label text-xs text-[var(--accent)]">
            {feedback}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="editorial-surface space-y-3 p-5 lg:col-span-5"
        >
          <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
            {editId ? 'Edit Interest' : 'Add Interest'}
          </h3>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as InterestCategory)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          >
            <option value="aquarium">Aquarium &amp; Fish</option>
            <option value="pets">Animals &amp; Pets</option>
            <option value="gaming">Mobile Legends / Gaming</option>
            <option value="other">Other</option>
          </select>
          <input
            required
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <input
            placeholder="Subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <textarea
            required
            rows={3}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <textarea
            rows={3}
            placeholder="Bullet highlights (one per line — e.g., favourite heroes or fish routines)"
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <label className="editorial-grid-border font-mono-label inline-flex cursor-pointer items-center gap-2 border bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)]">
            <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{imageUrl ? 'Replace Photo' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const err = validateImageFile(f);
                if (err) {
                  setFeedback(err);
                  return;
                }
                const up = await uploadImageWithProgress(f, 'interests');
                setImageUrl(up.publicUrl);
                setStoragePath(up.storagePath);
              }}
            />
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="font-mono-label border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
            >
              {editId ? 'Update Interest' : 'Save Interest'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={reset}
                className="editorial-grid-border border px-3 py-2 text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {interests.map((item) => (
            <div
              key={item.id}
              className="editorial-surface flex items-center justify-between gap-4 p-4"
            >
              <div>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[var(--accent)]">
                  {item.category}
                </span>
                <h4 className="font-editorial text-base font-bold text-[var(--text-primary)]">
                  {item.title}
                </h4>
                <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(item.id);
                    setCategory(item.category);
                    setTitle(item.title);
                    setSubtitle(item.subtitle || '');
                    setDescription(item.description);
                    setHighlightsText((item.highlights || []).join('\n'));
                    setImageUrl(item.image_url);
                    setStoragePath(item.storage_path);
                  }}
                  className="editorial-grid-border border px-2.5 py-1 text-xs text-[var(--text-primary)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteInterest(item.id)}
                  className="editorial-grid-border border p-1.5 text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WEBSITE SETTINGS & SOCIAL LINKS                                            */
/* -------------------------------------------------------------------------- */

export function SettingsManagerTab({
  settings,
  socialLinks,
  onChangeSettings,
  onChangeSocialLinks,
}: {
  settings: WebsiteSettings | null;
  socialLinks: SocialLink[];
  onChangeSettings: (next: WebsiteSettings) => void;
  onChangeSocialLinks: (next: SocialLink[]) => void;
}) {
  const [form, setForm] = useState({
    site_title: settings?.site_title || 'Portfolio — Curious by Nature',
    site_description: settings?.site_description || '',
    initials: settings?.initials || 'YN',
    profile_photo_url: settings?.profile_photo_url || '',
    contact_email: settings?.contact_email || 'hello@yourdomain.com',
    seo_title: settings?.seo_title || '',
    seo_description: settings?.seo_description || '',
    default_theme: (settings?.default_theme || 'dark') as ThemeMode,
    gallery_columns: settings?.gallery_columns || 3,
  });
  const [platform, setPlatform] = useState('');
  const [label, setLabel] = useState('');
  const [handle, setHandle] = useState('');
  const [url, setUrl] = useState('');
  const [feedback, setFeedback] = useState('');

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/content', {
      method: settings?.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        settings?.id
          ? { table: 'website_settings', id: settings.id, data: form }
          : { table: 'website_settings', data: form },
      ),
    });
    if (res.ok) {
      const { item } = (await res.json()) as { item: WebsiteSettings };
      onChangeSettings(item);
      setFeedback('Website settings saved.');
    }
  };

  const addSocial = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'social_links',
        data: {
          platform,
          label: label || platform,
          handle: handle || null,
          url,
          is_published: true,
        },
      }),
    });
    if (res.ok) {
      const { item } = (await res.json()) as { item: SocialLink };
      onChangeSocialLinks([...socialLinks, item]);
      setPlatform('');
      setLabel('');
      setHandle('');
      setUrl('');
      setFeedback('Social link added.');
    }
  };

  const deleteSocial = async (id: string) => {
    const res = await fetch('/api/admin/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'social_links', id }),
    });
    if (res.ok) {
      onChangeSocialLinks(socialLinks.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Website Settings &amp; Social Links
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Configure site metadata, initials monogram, SEO tags, theme defaults,
            and contact channels.
          </p>
        </div>
        {feedback && (
          <span className="font-mono-label text-xs text-[var(--accent)]">
            {feedback}
          </span>
        )}
      </div>

      <form onSubmit={saveSettings} className="editorial-surface space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Website Title
            </label>
            <input
              value={form.site_title}
              onChange={(e) => setForm({ ...form, site_title: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) =>
                setForm({ ...form, contact_email: e.target.value })
              }
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              Logo Initials
            </label>
            <input
              value={form.initials}
              onChange={(e) => setForm({ ...form, initials: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
                Default Theme
              </label>
              <select
                value={form.default_theme}
                onChange={(e) =>
                  setForm({ ...form, default_theme: e.target.value as ThemeMode })
                }
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
            <div>
              <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
                Gallery Columns
              </label>
              <select
                value={form.gallery_columns}
                onChange={(e) =>
                  setForm({
                    ...form,
                    gallery_columns: Number(e.target.value),
                  })
                }
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              SEO Title
            </label>
            <input
              value={form.seo_title}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-[10px] uppercase text-[var(--text-secondary)]">
              SEO Description
            </label>
            <input
              value={form.seo_description}
              onChange={(e) =>
                setForm({ ...form, seo_description: e.target.value })
              }
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="font-mono-label border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
        >
          Save Settings
        </button>
      </form>

      {/* Social Links */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={addSocial}
          className="editorial-surface space-y-3 p-5 lg:col-span-5"
        >
          <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
            Add Social Link
          </h3>
          <input
            required
            placeholder="Platform (e.g., Instagram)"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <input
            placeholder="Display label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <input
            placeholder="Handle (e.g., @username)"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <input
            required
            type="url"
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <button
            type="submit"
            className="font-mono-label inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {socialLinks.map((s) => (
            <div
              key={s.id}
              className="editorial-surface flex items-center justify-between p-4"
            >
              <div>
                <h4 className="font-editorial text-base font-bold text-[var(--text-primary)]">
                  {s.label}
                </h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  {s.handle ? `${s.handle} · ` : ''}
                  {s.url}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteSocial(s.id)}
                className="editorial-grid-border border p-1.5 text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MESSAGES INBOX                                                             */
/* -------------------------------------------------------------------------- */

export function MessagesInboxTab({
  messages,
  onChangeMessages,
}: {
  messages: ContactMessage[];
  onChangeMessages: (next: ContactMessage[]) => void;
}) {
  const toggleRead = async (msg: ContactMessage) => {
    const res = await fetch('/api/admin/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'contact_messages',
        id: msg.id,
        data: { is_read: !msg.is_read },
      }),
    });
    if (res.ok) {
      const { item } = (await res.json()) as { item: ContactMessage };
      onChangeMessages(messages.map((m) => (m.id === msg.id ? item : m)));
    }
  };

  const deleteMessage = async (id: string) => {
    const res = await fetch('/api/admin/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'contact_messages', id }),
    });
    if (res.ok) {
      onChangeMessages(messages.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
          Contact Messages
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Submissions from the public contact form stored securely in
          PostgreSQL.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="editorial-surface p-10 text-center text-sm text-[var(--text-secondary)]">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="editorial-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                      {msg.subject}
                    </span>
                    {!msg.is_read && (
                      <span className="font-mono-label border border-[var(--accent)] px-2 py-0.5 text-[10px] uppercase text-[var(--accent)]">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="font-mono-label mt-1 text-xs text-[var(--text-secondary)]">
                    From: {msg.name} ({msg.email}) ·{' '}
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="editorial-grid-border font-mono-label inline-flex items-center gap-1 border px-3 py-1.5 text-[11px] uppercase text-[var(--text-primary)]"
                  >
                    {msg.is_read ? (
                      <>
                        <Mail className="h-3.5 w-3.5" /> Mark Unread
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> Mark
                        Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(msg.id)}
                    className="editorial-grid-border border p-1.5 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
