import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { getPhotoById } from '../data/photos.js';
import { createPhotoFrame } from '../components/PhotoFrame.js';
import { createBirthdayCake } from '../components/BirthdayCake.js';
import { createMemoryGiftBox } from '../components/MemoryGiftBox.js';
import { createReplayButton } from '../components/ReplayButton.js';
import { AmbientParticleCanvas } from '../animations/particles.js';
import { animatePhotoReveal } from '../animations/photoAnimations.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildBirthdayScene(musicController, cinemaWorld) {
  const section = document.createElement('section');
  section.id = 'chapter-09';
  section.className = 'story-chapter chapter-birthday';

  section.innerHTML = `
    <canvas class="scene-canvas celebration-canvas" aria-hidden="true"></canvas>

    <div class="birthday-balloons" aria-hidden="true">
      <div class="balloon b-1"></div>
      <div class="balloon b-2"></div>
      <div class="balloon b-3"></div>
      <div class="balloon b-4"></div>
      <div class="balloon b-5"></div>
    </div>

    <div class="chapter-container birthday-container">
      <header class="chapter-header birthday-header">
        <span class="chapter-tag tag-gold">${storyData.birthday.tag}</span>
        <div class="glowing-age-20" aria-label="Age 20">20</div>
        <h2 class="birthday-main-heading">${storyData.birthday.mainHeading}</h2>
        <p class="birthday-date-badge">${storyData.birthday.date}</p>
      </header>

      <div class="birthday-stage-grid">
        <div class="birthday-cake-col">
          <div class="birthday-cake-slot"></div>
          <div class="celebrate-controls">
            <button type="button" class="launch-fireworks-btn">🎆 Launch Fireworks &amp; Confetti</button>
            <button type="button" class="toggle-candles-btn">🕯️ Blow Out Candles</button>
          </div>
        </div>
        <div class="birthday-photo-slot" id="photo-slot-06"></div>
      </div>

      <div class="birthday-gift-slot"></div>

      <article class="birthday-letter-card">
        ${storyData.birthday.paragraphs.map((p) => `<p class="birthday-para">${p}</p>`).join('')}

        <div class="birthday-finale-signoff">
          <h3 class="finale-happy">${storyData.birthday.closingHeading}</h3>
          <div class="finale-central-quote">
            ${storyData.birthday.centralLines.map((l) => `<p>${l}</p>`).join('')}
          </div>
          <div class="replay-slot"></div>
        </div>
      </article>
    </div>
  `;

  const cakeSlot = section.querySelector('.birthday-cake-slot');
  const cakeEl = createBirthdayCake();
  cakeSlot.appendChild(cakeEl);

  const giftSlot = section.querySelector('.birthday-gift-slot');
  const giftBoxEl = createMemoryGiftBox(storyData.giftLetters, musicController, (_item, idx) => {
    if (idx === storyData.giftLetters.length - 1) {
      celebrationEngine.launchConfetti(0.45);
      celebrationEngine.launchFirework(0.3, 0.14);
      celebrationEngine.launchFirework(0.7, 0.14);
      cinemaWorld?.launch3DFirework();
    }
  });
  giftSlot.appendChild(giftBoxEl);

  const photoSlot = section.querySelector('#photo-slot-06');
  const photoFrame = createPhotoFrame(getPhotoById('photo-06'), {
    musicController,
    extraClass: 'polaroid-special'
  });
  photoSlot.appendChild(photoFrame);

  const replaySlot = section.querySelector('.replay-slot');
  const replayBtn = createReplayButton(storyData.birthday.replayLabel, () => {
    musicController?.playEffect('pageTurn', 300);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  replaySlot.appendChild(replayBtn);

  const canvas = section.querySelector('.celebration-canvas');
  const celebrationEngine = new AmbientParticleCanvas(canvas, { mode: 'celebration' });

  const triggerCelebration = () => {
    celebrationEngine.resize();
    celebrationEngine.launchConfetti(0.32);
    musicController?.playEffect('confetti', 250);
    cinemaWorld?.triggerCharacterCelebrate();

    [0, 320, 680, 1050, 1450].forEach((delay, i) => {
      setTimeout(() => {
        celebrationEngine.launchFirework(0.16 + i * 0.17, 0.08 + (i % 2) * 0.1);
        cinemaWorld?.launch3DFirework();
        musicController?.playEffect('fireworks', 240);
      }, delay);
    });
  };

  section.querySelector('.launch-fireworks-btn').addEventListener('click', triggerCelebration);

  let candlesLit = true;
  const candlesBtn = section.querySelector('.toggle-candles-btn');
  const candleFlames = section.querySelectorAll('.candle-flame');
  const cakeGlow = section.querySelector('.cake-glow');

  candlesBtn.addEventListener('click', () => {
    candlesLit = !candlesLit;
    cinemaWorld?.toggleCandles();
    musicController?.playEffect('magicalChime', 200);
    candlesBtn.textContent = candlesLit ? '🕯️ Blow Out Candles' : '✨ Relight Candles';
    candleFlames.forEach((f) => {
      f.style.opacity = candlesLit ? '1' : '0';
      f.style.transform = candlesLit ? 'scale(1)' : 'scale(0.1)';
    });
    if (cakeGlow) {
      cakeGlow.style.opacity = candlesLit ? '1' : '0.15';
    }
    if (!candlesLit) {
      celebrationEngine.launchConfetti(0.32);
    }
  });

  // Periodic gentle fireworks while viewing Chapter 09
  let fireworkInterval = null;
  const startAutoFireworks = () => {
    if (fireworkInterval) return;
    fireworkInterval = window.setInterval(() => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        celebrationEngine.launchFirework(0.18 + Math.random() * 0.64, 0.07 + Math.random() * 0.16);
        cinemaWorld?.launch3DFirework();
      }
    }, 2200);
  };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top 65%',
      once: true,
      onEnter: () => {
        musicController?.setSceneMood('celebration', 1.2);
        triggerCelebration();
        startAutoFireworks();
      }
    }
  });

  tl.from(section.querySelector('.glowing-age-20'), {
    scale: 0.4,
    opacity: 0,
    duration: 0.95,
    ease: 'back.out(1.7)'
  })
    .from(section.querySelector('.birthday-main-heading'), {
      y: 26,
      opacity: 0,
      duration: 0.8
    }, '-=0.5')
    .from(cakeEl, {
      y: 55,
      opacity: 0,
      scale: 0.86,
      duration: 0.95,
      ease: 'back.out(1.4)',
      clearProps: 'transform'
    }, '-=0.4');

  enhanceKineticText(section);
  animatePhotoReveal(photoFrame, photoSlot, 0.2);

  return section;
}
