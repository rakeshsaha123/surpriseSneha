import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { getPhotoById } from '../data/photos.js';
import { createPhotoFrame } from '../components/PhotoFrame.js';
import { animatePhotoReveal } from '../animations/photoAnimations.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildDrawingSchoolScene(musicController, cinemaWorld) {
  const section = document.createElement('section');
  section.id = 'chapter-05';
  section.className = 'story-chapter chapter-drawing';

  section.innerHTML = `
    <div class="chapter-container">
      <header class="chapter-header">
        <span class="chapter-tag tag-gold">${storyData.drawingSchool.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.drawingSchool.title}</h2>
      </header>

      <div class="cinema-viewport-stage">
        <div class="stage-hud-pill">Exam Hall • Waiting for that familiar seat beside me</div>
        <button type="button" class="stage-action-btn sit-exam-btn">🪑 Sit Beside Me &amp; Release Butterfly</button>
      </div>

      <div class="chapter-story-grid drawing-grid glass-cinema-panel">
        <div class="narrative-column">
          ${storyData.drawingSchool.lines.map((line) => `<p class="story-line">${line}</p>`).join('')}
        </div>
        <div class="photo-column" id="photo-slot-03"></div>
      </div>
    </div>
  `;

  const photoSlot = section.querySelector('#photo-slot-03');
  const photoFrame = createPhotoFrame(getPhotoById('photo-03'), { musicController });
  photoSlot.appendChild(photoFrame);

  const sitBtn = section.querySelector('.sit-exam-btn');
  sitBtn.addEventListener('click', () => {
    cinemaWorld?.triggerExamSit();
    musicController?.playEffect('pencilDraw', 300);
    setTimeout(() => musicController?.playEffect('magicalChime', 300), 400);
    sitBtn.textContent = '✨ Drawing Together • Butterfly Awakened';
  });

  gsap.from(section.querySelector('.drawing-grid'), {
    y: 40,
    opacity: 0,
    duration: 0.9,
    scrollTrigger: {
      trigger: section.querySelector('.drawing-grid'),
      start: 'top 78%',
      once: true,
      onEnter: () => {
        musicController?.playEffect('clockTick', 400);
        cinemaWorld?.triggerExamSit();
      }
    }
  });

  enhanceKineticText(section);
  animatePhotoReveal(photoFrame, photoSlot, 0.2);

  return section;
}
