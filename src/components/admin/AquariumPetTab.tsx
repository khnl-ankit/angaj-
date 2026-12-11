'use client';

import { Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { AquariumEntry, FishSpecies, PetEntry } from '@/types/database';
import { uploadImageWithProgress, validateImageFile } from './adminTypes';

interface AquariumManagerProps {
  aquariums: AquariumEntry[];
  fishSpecies: FishSpecies[];
  onChangeAquariums: (next: AquariumEntry[]) => void;
  onChangeFish: (next: FishSpecies[]) => void;
}

export function AquariumManagerTab({
  aquariums,
  fishSpecies,
  onChangeAquariums,
  onChangeFish,
}: AquariumManagerProps) {
  const [subTab, setSubTab] = useState<'fish' | 'tanks'>('fish');
  const [feedback, setFeedback] = useState('');

  // Fish Form State
  const [fishId, setFishId] = useState<string | null>(null);
  const [commonName, setCommonName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [fishDesc, setFishDesc] = useState('');
  const [careInfo, setCareInfo] = useState('');
  const [tankZone, setTankZone] = useState('');
  const [temperament, setTemperament] = useState('');
  const [fishImage, setFishImage] = useState<string | null>(null);
  const [fishStoragePath, setFishStoragePath] = useState<string | null>(null);
  const [fishPublished, setFishPublished] = useState(true);

  // Aquarium Form State
  const [tankId, setTankId] = useState<string | null>(null);
  const [tankTitle, setTankTitle] = useState('');
  const [tankSpecs, setTankSpecs] = useState('');
  const [lighting, setLighting] = useState('');
  const [filtration, setFiltration] = useState('');
  const [aquascapeNotes, setAquascapeNotes] = useState('');
  const [experienceStory, setExperienceStory] = useState('');
  const [tankImage, setTankImage] = useState<string | null>(null);
  const [tankStoragePath, setTankStoragePath] = useState<string | null>(null);
  const [tankPublished, setTankPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetFishForm = () => {
    setFishId(null);
    setCommonName('');
    setScientificName('');
    setFishDesc('');
    setCareInfo('');
    setTankZone('');
    setTemperament('');
    setFishImage(null);
    setFishStoragePath(null);
    setFishPublished(true);
  };

  const resetTankForm = () => {
    setTankId(null);
    setTankTitle('');
    setTankSpecs('');
    setLighting('');
    setFiltration('');
    setAquascapeNotes('');
    setExperienceStory('');
    setTankImage(null);
    setTankStoragePath(null);
    setTankPublished(true);
  };

  const handleImagePick = async (
    file: File,
    target: 'fish' | 'tank',
  ) => {
    const err = validateImageFile(file);
    if (err) {
      setFeedback(err);
      return;
    }
    setFeedback('Uploading image...');
    try {
      const { publicUrl, storagePath } = await uploadImageWithProgress(
        file,
        target === 'fish' ? 'fish' : 'aquariums',
      );
      if (target === 'fish') {
        setFishImage(publicUrl);
        setFishStoragePath(storagePath);
      } else {
        setTankImage(publicUrl);
        setTankStoragePath(storagePath);
      }
      setFeedback('Image uploaded.');
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Upload failed.');
    }
  };

  const submitFish = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      common_name: commonName,
      scientific_name: scientificName || null,
      description: fishDesc,
      care_info: careInfo || null,
      tank_zone: tankZone || null,
      temperament: temperament || null,
      image_url: fishImage,
      storage_path: fishStoragePath,
      is_published: fishPublished,
    };

    const res = await fetch('/api/admin/content', {
      method: fishId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        fishId
          ? { table: 'fish_species', id: fishId, data: payload }
          : { table: 'fish_species', data: payload },
      ),
    });
    setSaving(false);

    if (res.ok) {
      const { item } = (await res.json()) as { item: FishSpecies };
      if (fishId) {
        onChangeFish(fishSpecies.map((f) => (f.id === fishId ? item : f)));
      } else {
        onChangeFish([...fishSpecies, item]);
      }
      resetFishForm();
      setFeedback('Fish species saved.');
    } else {
      setFeedback('Failed to save fish species.');
    }
  };

  const submitTank = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: tankTitle,
      tank_specs: tankSpecs || null,
      lighting: lighting || null,
      filtration: filtration || null,
      aquascape_notes: aquascapeNotes || null,
      experience_story: experienceStory || null,
      image_url: tankImage,
      storage_path: tankStoragePath,
      is_published: tankPublished,
    };

    const res = await fetch('/api/admin/content', {
      method: tankId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        tankId
          ? { table: 'aquarium_entries', id: tankId, data: payload }
          : { table: 'aquarium_entries', data: payload },
      ),
    });
    setSaving(false);

    if (res.ok) {
      const { item } = (await res.json()) as { item: AquariumEntry };
      if (tankId) {
        onChangeAquariums(aquariums.map((a) => (a.id === tankId ? item : a)));
      } else {
        onChangeAquariums([...aquariums, item]);
      }
      resetTankForm();
      setFeedback('Aquarium entry saved.');
    } else {
      setFeedback('Failed to save aquarium entry.');
    }
  };

  const togglePublish = async (
    table: 'fish_species' | 'aquarium_entries',
    id: string,
    current: boolean,
  ) => {
    const res = await fetch('/api/admin/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table,
        id,
        data: { is_published: !current },
      }),
    });
    if (res.ok) {
      const { item } = await res.json();
      if (table === 'fish_species') {
        onChangeFish(fishSpecies.map((f) => (f.id === id ? item : f)));
      } else {
        onChangeAquariums(aquariums.map((a) => (a.id === id ? item : a)));
      }
    }
  };

  const removeEntry = async (
    table: 'fish_species' | 'aquarium_entries',
    id: string,
  ) => {
    if (!window.confirm('Delete this entry?')) return;
    const res = await fetch('/api/admin/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table, id }),
    });
    if (res.ok) {
      if (table === 'fish_species') {
        onChangeFish(fishSpecies.filter((f) => f.id !== id));
      } else {
        onChangeAquariums(aquariums.filter((a) => a.id !== id));
      }
      setFeedback('Entry deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Aquarium &amp; Fish Management
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage freshwater fish species and aquarium showcase setups displayed
            on the public website.
          </p>
        </div>
        {feedback && (
          <span className="font-mono-label text-xs text-[var(--accent)]">
            {feedback}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubTab('fish')}
          className={`font-mono-label border px-4 py-2 text-xs uppercase tracking-wider ${
            subTab === 'fish'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--btn-on-accent)]'
              : 'editorial-grid-border bg-[var(--bg-card)] text-[var(--text-secondary)]'
          }`}
        >
          Fish Species ({fishSpecies.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('tanks')}
          className={`font-mono-label border px-4 py-2 text-xs uppercase tracking-wider ${
            subTab === 'tanks'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--btn-on-accent)]'
              : 'editorial-grid-border bg-[var(--bg-card)] text-[var(--text-secondary)]'
          }`}
        >
          Aquarium Setups ({aquariums.length})
        </button>
      </div>

      {subTab === 'fish' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={submitFish}
            className="editorial-surface space-y-4 p-5 lg:col-span-5"
          >
            <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
              {fishId ? 'Edit Fish Species' : 'Add Fish Species'}
            </h3>
            <input
              required
              placeholder="Fish common name (e.g., Cardinal Tetra)"
              value={commonName}
              onChange={(e) => setCommonName(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <input
              placeholder="Scientific name (optional)"
              value={scientificName}
              onChange={(e) => setScientificName(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Tank zone (e.g., Midwater)"
                value={tankZone}
                onChange={(e) => setTankZone(e.target.value)}
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
              <input
                placeholder="Temperament (e.g., Peaceful)"
                value={temperament}
                onChange={(e) => setTemperament(e.target.value)}
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Description & behavior observations"
              value={fishDesc}
              onChange={(e) => setFishDesc(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <textarea
              rows={2}
              placeholder="Fish-care info (temperature, water care, feeding)"
              value={careInfo}
              onChange={(e) => setCareInfo(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="editorial-grid-border font-mono-label inline-flex cursor-pointer items-center gap-2 border bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)]">
                <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{fishImage ? 'Replace Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImagePick(f, 'fish');
                  }}
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={fishPublished}
                  onChange={(e) => setFishPublished(e.target.checked)}
                />
                Published
              </label>
            </div>
            {fishImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={fishImage}
                alt="Fish preview"
                className="editorial-grid-border aspect-video w-full border object-cover"
              />
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="font-mono-label inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                {fishId ? 'Update Species' : 'Add Species'}
              </button>
              {fishId && (
                <button
                  type="button"
                  onClick={resetFishForm}
                  className="editorial-grid-border border px-3 py-2 text-xs text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {fishSpecies.map((fish) => (
              <div
                key={fish.id}
                className="editorial-surface flex items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-4">
                  {fish.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fish.image_url}
                      alt={fish.common_name}
                      className="h-14 w-20 shrink-0 object-cover"
                    />
                  )}
                  <div>
                    <h4 className="font-editorial text-base font-bold text-[var(--text-primary)]">
                      {fish.common_name}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {fish.scientific_name || fish.temperament || 'Freshwater'} ·{' '}
                      {fish.is_published ? 'Published' : 'Draft'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFishId(fish.id);
                      setCommonName(fish.common_name);
                      setScientificName(fish.scientific_name || '');
                      setFishDesc(fish.description);
                      setCareInfo(fish.care_info || '');
                      setTankZone(fish.tank_zone || '');
                      setTemperament(fish.temperament || '');
                      setFishImage(fish.image_url);
                      setFishStoragePath(fish.storage_path);
                      setFishPublished(fish.is_published);
                    }}
                    className="editorial-grid-border border px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      togglePublish('fish_species', fish.id, fish.is_published)
                    }
                    className="editorial-grid-border border p-1.5 text-[var(--text-primary)]"
                  >
                    {fish.is_published ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEntry('fish_species', fish.id)}
                    className="editorial-grid-border border p-1.5 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={submitTank}
            className="editorial-surface space-y-4 p-5 lg:col-span-5"
          >
            <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
              {tankId ? 'Edit Aquarium Entry' : 'Add Aquarium Setup'}
            </h3>
            <input
              required
              placeholder="Aquarium title (e.g., 20-Gallon Planted Nature Tank)"
              value={tankTitle}
              onChange={(e) => setTankTitle(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <input
              placeholder="Tank specs (dimensions / capacity)"
              value={tankSpecs}
              onChange={(e) => setTankSpecs(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Lighting"
                value={lighting}
                onChange={(e) => setLighting(e.target.value)}
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
              <input
                placeholder="Filtration"
                value={filtration}
                onChange={(e) => setFiltration(e.target.value)}
                className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Aquascape notes (plants, wood, stone)"
              value={aquascapeNotes}
              onChange={(e) => setAquascapeNotes(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <textarea
              rows={3}
              placeholder="Personal experience / story with this setup"
              value={experienceStory}
              onChange={(e) => setExperienceStory(e.target.value)}
              className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="editorial-grid-border font-mono-label inline-flex cursor-pointer items-center gap-2 border bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)]">
                <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{tankImage ? 'Replace Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImagePick(f, 'tank');
                  }}
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={tankPublished}
                  onChange={(e) => setTankPublished(e.target.checked)}
                />
                Published
              </label>
            </div>
            {tankImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tankImage}
                alt="Aquarium preview"
                className="editorial-grid-border aspect-video w-full border object-cover"
              />
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="font-mono-label inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                {tankId ? 'Update Aquarium' : 'Add Aquarium'}
              </button>
              {tankId && (
                <button
                  type="button"
                  onClick={resetTankForm}
                  className="editorial-grid-border border px-3 py-2 text-xs text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {aquariums.map((aq) => (
              <div
                key={aq.id}
                className="editorial-surface flex items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-4">
                  {aq.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={aq.image_url}
                      alt={aq.title}
                      className="h-14 w-20 shrink-0 object-cover"
                    />
                  )}
                  <div>
                    <h4 className="font-editorial text-base font-bold text-[var(--text-primary)]">
                      {aq.title}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {aq.tank_specs || 'Aquarium'} ·{' '}
                      {aq.is_published ? 'Published' : 'Draft'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTankId(aq.id);
                      setTankTitle(aq.title);
                      setTankSpecs(aq.tank_specs || '');
                      setLighting(aq.lighting || '');
                      setFiltration(aq.filtration || '');
                      setAquascapeNotes(aq.aquascape_notes || '');
                      setExperienceStory(aq.experience_story || '');
                      setTankImage(aq.image_url);
                      setTankStoragePath(aq.storage_path);
                      setTankPublished(aq.is_published);
                    }}
                    className="editorial-grid-border border px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      togglePublish('aquarium_entries', aq.id, aq.is_published)
                    }
                    className="editorial-grid-border border p-1.5 text-[var(--text-primary)]"
                  >
                    {aq.is_published ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEntry('aquarium_entries', aq.id)}
                    className="editorial-grid-border border p-1.5 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PetManagerProps {
  pets: PetEntry[];
  onChangePets: (next: PetEntry[]) => void;
}

export function PetManagerTab({ pets, onChangePets }: PetManagerProps) {
  const [petId, setPetId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [speciesType, setSpeciesType] = useState('');
  const [description, setDescription] = useState('');
  const [careNotes, setCareNotes] = useState('');
  const [story, setStory] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(true);
  const [feedback, setFeedback] = useState('');

  const resetForm = () => {
    setPetId(null);
    setName('');
    setSpeciesType('');
    setDescription('');
    setCareNotes('');
    setStory('');
    setImageUrl(null);
    setStoragePath(null);
    setIsPublished(true);
  };

  const handleUpload = async (file: File) => {
    const err = validateImageFile(file);
    if (err) {
      setFeedback(err);
      return;
    }
    setFeedback('Uploading photo...');
    try {
      const res = await uploadImageWithProgress(file, 'pets');
      setImageUrl(res.publicUrl);
      setStoragePath(res.storagePath);
      setFeedback('Pet photo uploaded.');
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Upload failed.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      species_type: speciesType,
      description,
      care_notes: careNotes || null,
      story: story || null,
      image_url: imageUrl,
      storage_path: storagePath,
      is_published: isPublished,
    };

    const res = await fetch('/api/admin/content', {
      method: petId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        petId
          ? { table: 'pet_entries', id: petId, data: payload }
          : { table: 'pet_entries', data: payload },
      ),
    });

    if (res.ok) {
      const { item } = (await res.json()) as { item: PetEntry };
      if (petId) {
        onChangePets(pets.map((p) => (p.id === petId ? item : p)));
      } else {
        onChangePets([...pets, item]);
      }
      resetForm();
      setFeedback('Pet entry saved.');
    }
  };

  const deletePet = async (id: string) => {
    if (!window.confirm('Delete this pet entry?')) return;
    const res = await fetch('/api/admin/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'pet_entries', id }),
    });
    if (res.ok) {
      onChangePets(pets.filter((p) => p.id !== id));
      setFeedback('Pet entry deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Pet Management
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Add pets, animal companions, care notes, stories, and photography.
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
          className="editorial-surface space-y-4 p-5 lg:col-span-5"
        >
          <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
            {petId ? 'Edit Pet Entry' : 'Add Pet Entry'}
          </h3>
          <input
            required
            placeholder="Pet name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <input
            required
            placeholder="Animal / species type (e.g., Dog, Bird, Turtle)"
            value={speciesType}
            onChange={(e) => setSpeciesType(e.target.value)}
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
          <input
            placeholder="Care notes (optional)"
            value={careNotes}
            onChange={(e) => setCareNotes(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <textarea
            rows={2}
            placeholder="Personal story or memory (optional)"
            value={story}
            onChange={(e) => setStory(e.target.value)}
            className="editorial-grid-border w-full border bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          <div className="flex items-center justify-between">
            <label className="editorial-grid-border font-mono-label inline-flex cursor-pointer items-center gap-2 border bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)]">
              <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{imageUrl ? 'Replace Photo' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                }}
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Published
            </label>
          </div>
          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Pet preview"
              className="editorial-grid-border aspect-video w-full border object-cover"
            />
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              className="font-mono-label inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--btn-on-accent)]"
            >
              <Plus className="h-3.5 w-3.5" />
              {petId ? 'Update Pet' : 'Add Pet'}
            </button>
            {petId && (
              <button
                type="button"
                onClick={resetForm}
                className="editorial-grid-border border px-3 py-2 text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {pets.map((pet) => (
            <div
              key={pet.id}
              className="editorial-surface flex items-center justify-between gap-4 p-4"
            >
              <div className="flex items-center gap-4">
                {pet.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pet.image_url}
                    alt={pet.name}
                    className="h-14 w-20 shrink-0 object-cover"
                  />
                )}
                <div>
                  <h4 className="font-editorial text-base font-bold text-[var(--text-primary)]">
                    {pet.name}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {pet.species_type} · {pet.is_published ? 'Published' : 'Draft'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPetId(pet.id);
                    setName(pet.name);
                    setSpeciesType(pet.species_type);
                    setDescription(pet.description);
                    setCareNotes(pet.care_notes || '');
                    setStory(pet.story || '');
                    setImageUrl(pet.image_url);
                    setStoragePath(pet.storage_path);
                    setIsPublished(pet.is_published);
                  }}
                  className="editorial-grid-border border px-2.5 py-1 text-xs text-[var(--text-primary)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deletePet(pet.id)}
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
