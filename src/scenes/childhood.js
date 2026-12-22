import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { getPhotoById } from '../data/photos.js';
import { createPhotoFrame } from '../components/PhotoFrame.js';
import { animatePhotoReveal } from '../animations/photoAnimations.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildChildhoodScene(musicController, cinemaWorld) {
  const section = document.createElement('section');
  section.id = 'chapter-02';
  section.className = 'story-chapter chapter-childhood';

  section.innerHTML = `
    <div class="chapter-container">
      <header class="chapter-header">
        <span class="chapter-tag tag-blue">${storyData.childhood.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.childhood.title}</h2>
      </header>

      <!-- Open 3D Cinema Stage Window for live Three.js KG Classroom & 3D Kids -->
      <div class="cinema-viewport-stage" aria-label="Interactive 3D Kindergarten classroom">
        <div class="stage-hud-pill">Interactive 3D Scene • Move or tap to play</div>
        <button type="button" class="stage-action-btn wave-kids-btn">👋 Wave &amp; Play with 3D Kids</button>
      </div>

      <div class="chapter-story-grid glass-cinema-panel">
        <div class="narrative-column">
          ${storyData.childhood.lines.map((line) => `<p class="story-line">${line}</p>`).join('')}
        </div>
        <div class="photo-column" id="photo-slot-01"></div>
      </div>
    </div>
  `;

  const photoSlot = section.querySelector('#photo-slot-01');
  const photoFrame = createPhotoFrame(getPhotoById('photo-01'), {
    lazy: false,
    musicController
  });
  photoSlot.appendChild(photoFrame);

  const waveBtn = section.querySelector('.wave-kids-btn');
  const stageArea = section.querySelector('.cinema-viewport-stage');

  const interactWithKids = () => {
    musicController?.playEffect('magicalChime', 250);
    cinemaWorld?.triggerCharacterCelebrate();
  };

  waveBtn.addEventListener('click', interactWithKids);
  stageArea.addEventListener('click', (e) => {
    if (e.target !== waveBtn) interactWithKids();
  });

  gsap.from(section.querySelector('.glass-cinema-panel'), {
    y: 45,
    opacity: 0,
    rotateX: 8,
    duration: 0.9,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: section.querySelector('.glass-cinema-panel'),
      start: 'top 80%',
      once: true,
      onEnter: () => musicController?.playEffect('pageTurn', 800)
    }
  });

  enhanceKineticText(section);
  animatePhotoReveal(photoFrame, photoSlot, 0.15);

  return section;
}
