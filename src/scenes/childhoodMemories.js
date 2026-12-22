import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { getPhotoById } from '../data/photos.js';
import { createPhotoFrame } from '../components/PhotoFrame.js';
import { animatePhotoReveal } from '../animations/photoAnimations.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildChildhoodMemoriesScene(musicController, cinemaWorld) {
  const section = document.createElement('section');
  section.id = 'chapter-03';
  section.className = 'story-chapter chapter-memories';

  const [sceneA, sceneB, sceneC] = storyData.memories.scenes;

  section.innerHTML = `
    <div class="chapter-container">
      <header class="chapter-header">
        <span class="chapter-tag tag-red">${storyData.memories.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.memories.title}</h2>
      </header>

      <!-- Live 3D Character Performance Stage -->
      <div class="cinema-viewport-stage stage-compact">
        <div class="stage-hud-pill">Tap any memory below to direct the 3D characters!</div>
      </div>

      <div class="memories-trio-grid">
        <article class="memory-card-3d is-active" data-mode="letter" tabindex="0" role="button">
          <div class="memory-badge badge-red">💌 Secret Notes</div>
          <div class="memory-card-body">
            <h3>${sceneA.title}</h3>
            <p>${sceneA.text}</p>
          </div>
          <span class="card-tap-hint">Tap to act out in 3D →</span>
        </article>

        <article class="memory-card-3d" data-mode="tiffin" tabindex="0" role="button">
          <div class="memory-badge badge-gold">🍱 Lunchbox Joy</div>
          <div class="memory-card-body">
            <h3>${sceneB.title}</h3>
            <p>${sceneB.text}</p>
          </div>
          <span class="card-tap-hint">Tap to open 3D tiffin →</span>
        </article>

        <article class="memory-card-3d" data-mode="quarrel" tabindex="0" role="button">
          <div class="memory-badge badge-blue">😤 Little Quarrels</div>
          <div class="memory-card-body">
            <h3>${sceneC.title}</h3>
            <p>${sceneC.text}</p>
            <p class="memory-subtext">${sceneC.subtext}</p>
          </div>
          <span class="card-tap-hint">Tap to see 3D pout →</span>
        </article>
      </div>

      <div class="chapter-story-grid memories-footer-grid glass-cinema-panel">
        <div class="photo-column" id="photo-slot-02"></div>
        <div class="narrative-column narrative-centered">
          <blockquote class="story-quote">${storyData.memories.ending}</blockquote>
        </div>
      </div>
    </div>
  `;

  const photoSlot = section.querySelector('#photo-slot-02');
  const photoFrame = createPhotoFrame(getPhotoById('photo-02'), { musicController });
  photoSlot.appendChild(photoFrame);

  const cards = [...section.querySelectorAll('.memory-card-3d')];
  const activateCard = (card) => {
    const mode = card.dataset.mode;
    cards.forEach((c) => c.classList.toggle('is-active', c === card));
    cinemaWorld?.setMemoryMode(mode);
    cinemaWorld?.triggerCharacterCelebrate();
    if (mode === 'letter') musicController?.playEffect('pageTurn', 250);
    if (mode === 'tiffin') musicController?.playEffect('tiffinPop', 250);
    if (mode === 'quarrel') musicController?.playEffect('magicalChime', 250);
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => activateCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard(card);
      }
    });
  });

  gsap.from(cards, {
    y: 42,
    opacity: 0,
    rotateX: 12,
    duration: 0.85,
    stagger: 0.16,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: section.querySelector('.memories-trio-grid'),
      start: 'top 78%',
      once: true,
      onEnter: () => musicController?.playEffect('tiffinPop', 800)
    }
  });

  enhanceKineticText(section);
  animatePhotoReveal(photoFrame, photoSlot);

  return section;
}
