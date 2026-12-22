import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildSixYearsScene(musicController) {
  const section = document.createElement('section');
  section.id = 'chapter-06';
  section.className = 'story-chapter chapter-six-years';

  section.innerHTML = `
    <div class="chapter-container">
      <header class="chapter-header">
        <span class="chapter-tag tag-blue">${storyData.sixYears.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.sixYears.title}</h2>
      </header>

      <div class="cinema-viewport-stage stage-compact">
        <div class="stage-hud-pill">Empty Drawing Hall • Time Turning Quietly</div>
      </div>

      <div class="six-years-counter-wrap glass-cinema-panel dark-glass">
        <div class="six-years-display">${storyData.sixYears.bigCounter}</div>
        <div class="timeline-bar" aria-hidden="true">
          <span class="tl-node">Class 9</span>
          <span class="tl-track"><i class="tl-progress"></i></span>
          <span class="tl-node">+ 6 Years</span>
        </div>

        <div class="narrative-column narrative-centered six-years-copy">
          ${storyData.sixYears.lines.map((line) => `<p class="story-line">${line}</p>`).join('')}
          <p class="story-closing-note">${storyData.sixYears.closing}</p>
        </div>
      </div>
    </div>
  `;

  const counterEl = section.querySelector('.six-years-display');
  const tlProgress = section.querySelector('.tl-progress');

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top 65%',
      once: true,
      onEnter: () => musicController?.playEffect('pageTurn', 900)
    }
  });

  tl.to(tlProgress, { width: '100%', duration: 2.2, ease: 'power1.inOut' })
    .from(counterEl, { scale: 0.78, opacity: 0, y: 24, duration: 1.0, ease: 'power3.out' }, '-=1.5');

  enhanceKineticText(section);

  return section;
}
