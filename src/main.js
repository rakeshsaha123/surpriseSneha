import './styles/global.css';
import './styles/scenes.css';
import './styles/animations.css';
import './styles/responsive.css';

import { MusicController } from './components/MusicController.js';
import { ProgressIndicator } from './components/ProgressIndicator.js';
import { MovieTourController } from './components/MovieTourController.js';
import { initLightbox } from './components/PhotoFrame.js';
import { setupScrollInfrastructure, refreshScrollTriggers } from './animations/scrollAnimations.js';
import { CinemaWorld } from './three/CinemaWorld.js';

import { buildOpeningScene } from './scenes/opening.js';
import { buildChildhoodScene } from './scenes/childhood.js';
import { buildChildhoodMemoriesScene } from './scenes/childhoodMemories.js';
import { buildSeparationScene } from './scenes/separation.js';
import { buildDrawingSchoolScene } from './scenes/drawingSchool.js';
import { buildSixYearsScene } from './scenes/sixYears.js';
import { buildInstagramReunionScene } from './scenes/instagramReunion.js';
import { buildWhatsappMemoriesScene } from './scenes/whatsappMemories.js';
import { buildBirthdayScene } from './scenes/birthday.js';

function renderFilmHud(mountEl, movieTour, musicController) {
  if (!mountEl) return;
  mountEl.innerHTML = `
    <div class="film-hud-dock" role="region" aria-label="3D Film playback controls">
      <button type="button" class="hud-film-toggle" aria-label="Play or pause 3D animated film tour">
        <span class="hud-film-icon">▶</span>
        <span class="hud-film-label">Play 3D Film</span>
      </button>
      <button type="button" class="hud-next-btn" aria-label="Jump to next chapter">Next ↓</button>
      <button type="button" class="hud-gift-btn" aria-label="Jump to interactive gift box and memory letters">🎁 Gift</button>
    </div>
  `;

  const toggleBtn = mountEl.querySelector('.hud-film-toggle');
  const iconEl = mountEl.querySelector('.hud-film-icon');
  const labelEl = mountEl.querySelector('.hud-film-label');
  const nextBtn = mountEl.querySelector('.hud-next-btn');
  const giftBtn = mountEl.querySelector('.hud-gift-btn');

  movieTour.onToggle = (playing) => {
    toggleBtn.classList.toggle('is-playing', playing);
    iconEl.textContent = playing ? '⏸' : '▶';
    labelEl.textContent = playing ? 'Pause Film' : 'Play 3D Film';
  };

  toggleBtn.addEventListener('click', () => movieTour.toggle());

  nextBtn.addEventListener('click', () => {
    if (!musicController.hasStarted) {
      musicController.startExperience();
    }
    const chapters = [...document.querySelectorAll('.story-chapter')];
    const currentY = window.scrollY + window.innerHeight * 0.35;
    const next = chapters.find((ch) => ch.offsetTop > currentY) || chapters[0];
    next?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  giftBtn.addEventListener('click', () => {
    if (!musicController.hasStarted) {
      musicController.startExperience();
    }
    const giftTarget = document.querySelector('.gift-letters-section');
    giftTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

function bootstrapStory() {
  const storyRoot = document.getElementById('story-root');
  const musicMount = document.getElementById('music-mount');
  const progressMount = document.getElementById('progress-mount');
  const filmHudMount = document.getElementById('film-hud-mount');
  const loadingScreen = document.getElementById('loading-screen');
  const cinemaCanvas = document.getElementById('cinema-3d-canvas');

  const musicController = new MusicController(musicMount);
  const progressIndicator = new ProgressIndicator(progressMount);
  const cinemaWorld = new CinemaWorld(cinemaCanvas, musicController);
  const movieTour = new MovieTourController(musicController);

  initLightbox(musicController);
  renderFilmHud(filmHudMount, movieTour, musicController);

  // Build all 9 connected 3D cinematic chapters
  const opening = buildOpeningScene(musicController, cinemaWorld, movieTour);
  storyRoot.appendChild(opening.section);
  storyRoot.appendChild(buildChildhoodScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildChildhoodMemoriesScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildSeparationScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildDrawingSchoolScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildSixYearsScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildInstagramReunionScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildWhatsappMemoriesScene(musicController, cinemaWorld));
  storyRoot.appendChild(buildBirthdayScene(musicController, cinemaWorld));

  // Register ScrollTrigger mood shifts, progress updates & 3D CinemaWorld camera sync
  setupScrollInfrastructure(progressIndicator, musicController, cinemaWorld);

  const finishLoading = () => {
    if (loadingScreen) {
      loadingScreen.classList.add('is-hidden');
      setTimeout(() => {
        loadingScreen.remove();
      }, 650);
    }
    opening.animateOpening();
    refreshScrollTriggers();
  };

  if (document.readyState === 'complete') {
    setTimeout(finishLoading, 400);
  } else {
    window.addEventListener('load', () => setTimeout(finishLoading, 400), { once: true });
  }
}

document.addEventListener('DOMContentLoaded', bootstrapStory);
