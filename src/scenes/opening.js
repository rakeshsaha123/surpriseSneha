import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { createStorybook } from '../components/Storybook.js';
import { typewriterReveal } from '../animations/textAnimations.js';

export function buildOpeningScene(musicController, cinemaWorld, movieTour) {
  const section = document.createElement('section');
  section.id = 'chapter-01';
  section.className = 'story-chapter chapter-opening';
  section.innerHTML = `
    <div class="opening-dark-veil"></div>
    <div class="opening-single-star" aria-hidden="true">✦</div>

    <div class="chapter-container opening-layout">
      <div class="opening-storybook-slot" title="Tap to open the 3D storybook"></div>

      <div class="opening-copy glass-cinema-card">
        <span class="chapter-tag tag-gold">Chapter 01 • 3D Animated Story</span>
        <p class="op-type-line1"></p>
        <p class="op-type-line2"></p>
        <h1 class="op-recipient">${storyData.opening.name}</h1>
        <p class="op-subtitle">${storyData.opening.ageLine}</p>

        <div class="op-actions">
          <button type="button" class="start-experience-btn">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
            <span>${storyData.opening.startButton}</span>
          </button>

          <button type="button" class="watch-film-btn">
            <span>▶ Watch as 3D Film</span>
          </button>
        </div>

        <a href="#chapter-02" class="scroll-cue" aria-label="Scroll to begin the journey">
          <span>${storyData.opening.scrollCue}</span>
        </a>
      </div>
    </div>
  `;

  const storybookSlot = section.querySelector('.opening-storybook-slot');
  const storybook = createStorybook();
  storybookSlot.appendChild(storybook);

  const startBtn = section.querySelector('.start-experience-btn');
  const watchFilmBtn = section.querySelector('.watch-film-btn');
  const scrollCue = section.querySelector('.scroll-cue');

  const openBookInteraction = () => {
    musicController.startExperience();
    musicController.playEffect('pageTurn', 200);
    cinemaWorld?.triggerCharacterCelebrate();
    startBtn.classList.add('is-started');
    startBtn.querySelector('span').textContent = 'Music On • Scroll or Watch Film';
    gsap.to(storybook.querySelector('.sb-front-cover'), {
      rotateY: -165,
      duration: 1.4,
      ease: 'power2.inOut'
    });
  };

  startBtn.addEventListener('click', openBookInteraction);
  storybook.addEventListener('click', openBookInteraction);

  watchFilmBtn.addEventListener('click', () => {
    openBookInteraction();
    movieTour?.start();
  });

  scrollCue.addEventListener('click', (e) => {
    e.preventDefault();
    if (!musicController.hasStarted) {
      musicController.startExperience();
    }
    document.getElementById('chapter-02')?.scrollIntoView({ behavior: 'smooth' });
  });

  const animateOpening = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const darkVeil = section.querySelector('.opening-dark-veil');
    const star = section.querySelector('.opening-single-star');
    const frontCover = section.querySelector('.sb-front-cover');
    const line1 = section.querySelector('.op-type-line1');
    const line2 = section.querySelector('.op-type-line2');
    const nameEl = section.querySelector('.op-recipient');
    const subEl = section.querySelector('.op-subtitle');

    if (prefersReduced) {
      darkVeil.style.opacity = '0';
      darkVeil.style.pointerEvents = 'none';
      star.style.opacity = '0';
      line1.textContent = storyData.opening.lead1;
      line2.textContent = storyData.opening.lead2;
      return;
    }

    const tl = gsap.timeline({ delay: 0.2 });
    tl.fromTo(star, { scale: 0, opacity: 0 }, { scale: 1.45, opacity: 1, duration: 0.75, ease: 'power2.out' })
      .to(star, { scale: 0.9, opacity: 0, duration: 0.6, ease: 'power2.in' }, '+=0.2')
      .to(darkVeil, { opacity: 0, duration: 1.15, ease: 'power2.inOut', onComplete: () => (darkVeil.style.pointerEvents = 'none') }, '-=0.45')
      .from(storybook, { y: 45, opacity: 0, rotateX: 18, scale: 0.88, duration: 1.0, ease: 'power3.out' }, '-=0.5')
      .to(frontCover, { rotateY: -152, duration: 1.4, ease: 'power2.inOut' }, '-=0.2')
      .add(typewriterReveal(line1, storyData.opening.lead1, 1.25), '-=0.5')
      .add(typewriterReveal(line2, storyData.opening.lead2, 1.2), '+=0.12')
      .from([nameEl, subEl, startBtn, watchFilmBtn, scrollCue], {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.2');
  };

  return { section, animateOpening };
}
