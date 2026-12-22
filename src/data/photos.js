import { discoveredPhotos } from 'virtual:user-photos';

const BASE = import.meta.env.BASE_URL || '/';
const withBase = (relPath) => `${BASE}${relPath.replace(/^\/+/, '')}`;

export const PLACEHOLDER_PHOTO = withBase('images/placeholders/photo-placeholder.svg');

/**
 * Curated mapping of Sneha's 6 photographs in `/photo` across all chapters,
 * honouring that these are her present-day (age 20) photographs looking back
 * across her journey from KG to her 20th birthday.
 */
const curatedPhotoPaths = {
  'photo-01': withBase(encodeURI('photo/WhatsApp Image 2026-12-22 at 8.24.20 PM (1).jpeg')),
  'photo-02': withBase(encodeURI('photo/WhatsApp Image 2026-12-22 at 8.24.07 PM.jpeg')),
  'photo-03': withBase(encodeURI('photo/WhatsApp Image 2026-12-22 at 8.24.07 PM (1).jpeg')),
  'photo-04': withBase(encodeURI('photo/WhatsApp Image 2026-12-22 at 8.24.21 PM (1).jpeg')),
  'photo-05': withBase(encodeURI('photo/WhatsApp Image 2026-12-22 at 8.24.20 PM.jpeg')),
  'photo-06': withBase(encodeURI('photo/WhatsApp Image 2026-12-22 at 8.24.21 PM.jpeg'))
};

const baseSlots = [
  {
    id: 'photo-01',
    slotLabel: 'Sneha • Then & Now',
    src: curatedPhotoPaths['photo-01'],
    category: 'childhood',
    caption: 'That little KG girl, all grown up today.',
    subtitle: 'Remembering Where It Started',
    chapter: 'childhood',
    rotation: -4
  },
  {
    id: 'photo-02',
    slotLabel: 'Sneha • Same Spark',
    src: curatedPhotoPaths['photo-02'],
    category: 'childhood',
    caption: 'Years pass, yet that playful smile never changed.',
    subtitle: 'Same Mischievous Spirit',
    chapter: 'memories',
    rotation: 3.5
  },
  {
    id: 'photo-03',
    slotLabel: 'Sneha • Growing Stronger',
    src: curatedPhotoPaths['photo-03'],
    category: 'growing-up',
    caption: 'From exam-hall benches to shining on her own.',
    subtitle: '20 Years of Grace',
    chapter: 'growing-up',
    rotation: -3
  },
  {
    id: 'photo-04',
    slotLabel: 'Sneha • Recent Memory',
    src: curatedPhotoPaths['photo-04'],
    category: 'recent',
    caption: 'Look at you now — glowing and unstoppable!',
    subtitle: 'After the Unexpected Reunion',
    chapter: 'present',
    rotation: 3
  },
  {
    id: 'photo-05',
    slotLabel: 'Sneha • Golden Moment',
    src: curatedPhotoPaths['photo-05'],
    category: 'recent',
    caption: 'A smile worth keeping forever.',
    subtitle: 'Two Years of Endless Talks',
    chapter: 'present',
    rotation: -2.5
  },
  {
    id: 'photo-06',
    slotLabel: 'Birthday Star • Age 20',
    src: curatedPhotoPaths['photo-06'],
    category: 'special',
    caption: 'Happy 20th Birthday, Sneha ❤️',
    subtitle: '26 December 2026 • Turning 20',
    chapter: 'birthday',
    rotation: 0
  }
];

const curatedSet = new Set(Object.values(curatedPhotoPaths));
const uploadedAll = [
  ...(discoveredPhotos?.photoFolder || []),
  ...(discoveredPhotos?.snehaFolder || [])
].map((u) => withBase(u));

export const photos = baseSlots.map((slot) => ({
  ...slot,
  avifSrc: null
}));

export const extraGalleryPhotos = [...new Set(uploadedAll)]
  .filter((url) => !curatedSet.has(url))
  .map((url, idx) => ({
    id: `photo-extra-${idx + 1}`,
    slotLabel: `Memory ${idx + 7}`,
    src: url,
    avifSrc: null,
    category: 'recent',
    caption: 'Another cherished smile.',
    subtitle: 'From Sneha’s Photo Collection',
    chapter: 'present',
    rotation: idx % 2 === 0 ? 2.5 : -2.5
  }));

export function getPhotoById(id) {
  return photos.find((p) => p.id === id) || photos[0];
}
