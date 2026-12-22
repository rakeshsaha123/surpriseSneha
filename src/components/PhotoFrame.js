import { PLACEHOLDER_PHOTO } from '../data/photos.js';

let lightboxInstance = null;

/**
 * Singleton Lightbox for enlarging any Polaroid photograph with camera click sound.
 */
export function initLightbox(musicController) {
  if (lightboxInstance) return lightboxInstance;

  const modal = document.createElement('div');
  modal.className = 'photo-lightbox';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-dialog">
      <button type="button" class="lb-close" aria-label="Close photograph view">&times;</button>
      <div class="lb-polaroid">
        <div class="lb-media-wrap">
          <img class="lb-img" alt="" />
        </div>
        <div class="lb-meta">
          <span class="lb-slot"></span>
          <p class="lb-caption"></p>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const imgEl = modal.querySelector('.lb-img');
  const slotEl = modal.querySelector('.lb-slot');
  const capEl = modal.querySelector('.lb-caption');
  const closeBtn = modal.querySelector('.lb-close');
  const backdrop = modal.querySelector('.lb-backdrop');

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  };

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      close();
    }
  });

  lightboxInstance = {
    open(photo, resolvedSrc) {
      if (musicController) musicController.playEffect('cameraClick', 150);
      imgEl.src = resolvedSrc || PLACEHOLDER_PHOTO;
      imgEl.alt = photo.caption || photo.slotLabel;
      slotEl.textContent = photo.subtitle || photo.slotLabel;
      capEl.textContent = photo.caption || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
    }
  };

  return lightboxInstance;
}

/**
 * Creates an interactive 3D Polaroid photo frame with automatic placeholder fallback.
 * Never shows broken image icons even if external photos are not yet added.
 */
export function createPhotoFrame(photo, options = {}) {
  const { lazy = true, musicController = null, extraClass = '' } = options;
  const wrapper = document.createElement('figure');
  wrapper.className = `polaroid-frame is-placeholder ${extraClass}`.trim();
  wrapper.style.setProperty('--tilt', `${photo.rotation ?? 0}deg`);
  wrapper.setAttribute('tabindex', '0');
  wrapper.setAttribute('role', 'button');
  wrapper.setAttribute('aria-label', `View ${photo.slotLabel}: ${photo.caption}`);

  wrapper.innerHTML = `
    <div class="polaroid-inner">
      <div class="polaroid-tape" aria-hidden="true"></div>
      <div class="polaroid-photo-box">
        <img
          class="polaroid-img"
          src="${PLACEHOLDER_PHOTO}"
          alt="${photo.slotLabel} — ${photo.caption}"
          ${lazy ? 'loading="lazy"' : ''}
          decoding="async"
        />
        <div class="polaroid-placeholder-badge">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          <span>${photo.slotLabel}</span>
        </div>
      </div>
      <figcaption class="polaroid-caption">
        <span class="polaroid-subtitle">${photo.subtitle || ''}</span>
        <span class="polaroid-handwriting">${photo.caption}</span>
      </figcaption>
    </div>
  `;

  const imgEl = wrapper.querySelector('.polaroid-img');
  let activeSrc = PLACEHOLDER_PHOTO;

  // Attempt to preload real photograph (AVIF first if supported, then WebP)
  const tryLoadRealPhoto = () => {
    const candidates = [photo.avifSrc, photo.src].filter(Boolean);
    const tryNext = (idx) => {
      if (idx >= candidates.length) {
        wrapper.classList.add('is-placeholder');
        imgEl.src = PLACEHOLDER_PHOTO;
        activeSrc = PLACEHOLDER_PHOTO;
        return;
      }
      const probe = new Image();
      probe.onload = () => {
        // Ensure the image actually has natural dimensions (avoid empty/broken files)
        if (probe.naturalWidth > 0) {
          activeSrc = candidates[idx];
          imgEl.src = activeSrc;
          wrapper.classList.remove('is-placeholder');
          wrapper.classList.add('has-real-photo');
        } else {
          tryNext(idx + 1);
        }
      };
      probe.onerror = () => tryNext(idx + 1);
      probe.src = candidates[idx];
    };
    tryNext(0);
  };

  tryLoadRealPhoto();

  // Subtle 3D mouse-tilt interaction
  const inner = wrapper.querySelector('.polaroid-inner');
  wrapper.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = wrapper.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    inner.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(10px)`;
  });
  wrapper.addEventListener('pointerleave', () => {
    inner.style.transform = '';
  });

  const openPhoto = () => {
    const lb = initLightbox(musicController);
    lb.open(photo, activeSrc);
  };

  wrapper.addEventListener('click', openPhoto);
  wrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPhoto();
    }
  });

  return wrapper;
}
