import type {
  AquariumEntry,
  ContactMessage,
  EducationEntry,
  FishSpecies,
  GalleryCategory,
  GalleryImage,
  InterestEntry,
  PersonalProfile,
  PetEntry,
  SocialLink,
  WebsiteSettings,
} from '@/types/database';

export type AdminTabId =
  | 'overview'
  | 'photos'
  | 'gallery'
  | 'aquarium'
  | 'pets'
  | 'about'
  | 'interests'
  | 'settings'
  | 'messages';

export interface AdminBootstrapData {
  admin: {
    id: string;
    email: string;
    display_name: string;
    role: string;
  };
  profile: PersonalProfile | null;
  education: EducationEntry[];
  interests: InterestEntry[];
  categories: GalleryCategory[];
  gallery: GalleryImage[];
  fishSpecies: FishSpecies[];
  aquariums: AquariumEntry[];
  pets: PetEntry[];
  socialLinks: SocialLink[];
  settings: WebsiteSettings | null;
  messages: ContactMessage[];
}

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `"${file.name}" is not a supported image (use JPG, PNG, WEBP, or AVIF).`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" exceeds the 10 MB size limit.`;
  }
  return null;
}

export function uploadImageWithProgress(
  file: File,
  folder: string,
  onProgress?: (percent: number) => void,
): Promise<{ publicUrl: string; storagePath: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload');

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const json = JSON.parse(xhr.responseText) as {
          publicUrl?: string;
          storagePath?: string;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && json.publicUrl && json.storagePath) {
          resolve({
            publicUrl: json.publicUrl,
            storagePath: json.storagePath,
          });
        } else {
          reject(new Error(json.error || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Unexpected response during file upload.'));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload.'));
    });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    xhr.send(formData);
  });
}
