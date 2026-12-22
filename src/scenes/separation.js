import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildSeparationScene(musicController) {
  const section = document.createElement('section');
  section.id = 'chapter-04';
  section.className = 'story-chapter chapter-separation';

  section.innerHTML = `
    <div class="chapter-container">
      <header class="chapter-header">
        <span class="chapter-tag tag-blue">${storyData.separation.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.separation.title}</h2>
      </header>

      <div class="cinema-viewport-stage">
        <div class="stage-hud-pill">Two schools ahead • One drawing pencil bridge</div>
        <a href="#chapter-05" class="stage-action-btn">✏️ Follow the Pencil to Exam Hall ↓</a>
      </div>

      <div class="glass-cinema-panel narrative-column narrative-centered sep-narrative">
        ${storyData.separation.lines.map((line) => `<p class="story-line">${line}</p>`).join('')}
      </div>
    </div>
  `;

  gsap.from(section.querySelector('.sep-narrative'), {
    y: 35,
    opacity: 0,
    duration: 0.9,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: section.querySelector('.sep-narrative'),
      start: 'top 80%',
      once: true,
      onEnter: () => musicController?.playEffect('pageTurn', 900)
    }
  });

  enhanceKineticText(section);

  return section;
}
