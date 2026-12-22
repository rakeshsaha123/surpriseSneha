import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { getPhotoById, extraGalleryPhotos } from '../data/photos.js';
import { createPhotoFrame } from '../components/PhotoFrame.js';
import { trustHandsStarSVG } from '../components/illustrations.js';
import { animatePhotoReveal } from '../animations/photoAnimations.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildWhatsappMemoriesScene(musicController) {
  const section = document.createElement('section');
  section.id = 'chapter-08';
  section.className = 'story-chapter chapter-whatsapp';

  section.innerHTML = `
    <div class="chapter-container">
      <header class="chapter-header">
        <span class="chapter-tag tag-blue">${storyData.whatsapp.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.whatsapp.title}</h2>
      </header>

      <div class="wa-showcase-grid">
        <div class="wa-phone-3d">
          <div class="wa-header">
            <div class="wa-avatar">SP</div>
            <div class="wa-contact-meta">
              <strong>Sneha Paul</strong>
              <span>2 years of conversations</span>
            </div>
            <div class="wa-clock-badge">🌙 <span class="wa-evening-time">8:15 PM</span></div>
          </div>

          <div class="wa-chat-body">
            ${storyData.whatsapp.sampleBubbles
              .map(
                (b) => `
              <div class="wa-bubble wa-bubble-${b.side}">
                <span class="wa-bubble-text">${b.label}</span>
                <span class="wa-bubble-time">${b.time}</span>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="wa-tap-bar">
            <button type="button" class="wa-react-btn" data-emoji="😂">😂 Laugh</button>
            <button type="button" class="wa-react-btn" data-emoji="✨">✨ Sparkle</button>
            <button type="button" class="wa-react-btn" data-emoji="💛">💛 Gratitude</button>
          </div>
        </div>

        <div class="wa-story-col glass-cinema-panel">
          <div class="narrative-column">
            ${storyData.whatsapp.introLines.map((l) => `<p class="story-line">${l}</p>`).join('')}
          </div>

          <div class="wa-topic-pills">
            ${storyData.whatsapp.tags.map((t) => `<span class="wa-pill">${t}</span>`).join('')}
          </div>

          <p class="story-line wa-rhythm">${storyData.whatsapp.rhythmLine}</p>

          <div class="wa-reconnection-box">
            ${storyData.whatsapp.reconnectionLines.map((l) => `<p class="story-line">${l}</p>`).join('')}
          </div>
        </div>
      </div>

      <!-- Recent Memory Gallery (Photo 04, Photo 05 + any extra uploaded photos from /photo) -->
      <div class="recent-gallery-wrap">
        <div class="photo-slot-inline" id="photo-slot-04"></div>
        <div class="photo-slot-inline" id="photo-slot-05"></div>
      </div>

      <!-- TRUST SECTION -->
      <div class="trust-section-card" aria-label="Trust tribute">
        <div class="trust-visual">
          ${trustHandsStarSVG()}
        </div>
        <div class="trust-copy">
          <span class="trust-kicker">Sincere Gratitude</span>
          <h3>${storyData.whatsapp.trustTitle}</h3>
          ${storyData.whatsapp.trustLines.map((l) => `<p class="trust-line">${l}</p>`).join('')}
        </div>
      </div>
    </div>
  `;

  const galleryWrap = section.querySelector('.recent-gallery-wrap');
  const slot04 = section.querySelector('#photo-slot-04');
  const slot05 = section.querySelector('#photo-slot-05');
  const frame04 = createPhotoFrame(getPhotoById('photo-04'), { musicController });
  const frame05 = createPhotoFrame(getPhotoById('photo-05'), { musicController });
  slot04.appendChild(frame04);
  slot05.appendChild(frame05);

  // Automatically connect any extra photos uploaded to `/photo`
  extraGalleryPhotos.forEach((extraPhoto, idx) => {
    const extraSlot = document.createElement('div');
    extraSlot.className = 'photo-slot-inline';
    const extraFrame = createPhotoFrame(extraPhoto, { musicController });
    extraSlot.appendChild(extraFrame);
    galleryWrap.appendChild(extraSlot);
    animatePhotoReveal(extraFrame, extraSlot, 0.15 + idx * 0.1);
  });

  // Interactive reaction buttons add live bubbles with sound
  const chatBody = section.querySelector('.wa-chat-body');
  section.querySelectorAll('.wa-react-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      musicController?.playEffect('whatsappPop', 150);
      const bubble = document.createElement('div');
      bubble.className = 'wa-bubble wa-bubble-right wa-bubble-live';
      bubble.innerHTML = `<span class="wa-bubble-text">${btn.dataset.emoji} Another smile added!</span><span class="wa-bubble-time">Just now</span>`;
      chatBody.appendChild(bubble);
      if (chatBody.children.length > 6) {
        chatBody.removeChild(chatBody.firstElementChild);
      }
      gsap.from(bubble, { y: 14, scale: 0.85, opacity: 0, duration: 0.35, ease: 'back.out(1.7)' });
    });
  });

  const bubbles = section.querySelectorAll('.wa-bubble');
  const timeEl = section.querySelector('.wa-evening-time');
  const evenings = ['8:15 PM', '9:40 PM', '11:05 PM', '12:30 AM'];

  const waTl = gsap.timeline({
    scrollTrigger: {
      trigger: section.querySelector('.wa-phone-3d'),
      start: 'top 74%',
      once: true
    }
  });

  waTl.from(section.querySelector('.wa-phone-3d'), {
    y: 40,
    opacity: 0,
    rotateY: 16,
    duration: 0.9,
    ease: 'power3.out'
  });

  bubbles.forEach((b, idx) => {
    waTl.from(
      b,
      {
        y: 16,
        scale: 0.9,
        opacity: 0,
        duration: 0.42,
        ease: 'back.out(1.6)',
        onStart: () => {
          musicController?.playEffect('whatsappPop', 180);
          if (timeEl) timeEl.textContent = evenings[idx % evenings.length];
        }
      },
      '+=0.14'
    );
  });

  gsap.from(section.querySelectorAll('.wa-pill'), {
    scale: 0.85,
    opacity: 0,
    y: 12,
    stagger: 0.08,
    duration: 0.5,
    scrollTrigger: {
      trigger: section.querySelector('.wa-topic-pills'),
      start: 'top 82%',
      once: true
    }
  });

  gsap.from(section.querySelector('.trust-section-card'), {
    y: 38,
    opacity: 0,
    duration: 0.95,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: section.querySelector('.trust-section-card'),
      start: 'top 78%',
      once: true,
      onEnter: () => musicController?.playEffect('magicalChime', 900)
    }
  });

  enhanceKineticText(section);
  animatePhotoReveal(frame04, slot04, 0.1);
  animatePhotoReveal(frame05, slot05, 0.25);

  return section;
}
