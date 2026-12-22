/**
 * Interactive "Watch as 3D Movie" auto-scroll controller so the entire webpage
 * plays smoothly like a continuous animated film on desktop and mobile.
 */
export class MovieTourController {
  constructor(musicController, onToggle) {
    this.musicController = musicController;
    this.onToggle = onToggle;
    this.isPlaying = false;
    this.rafId = null;
    this.lastTime = 0;
    this.speedPxPerSec = window.innerWidth < 768 ? 105 : 135;

    this.stopOnManualInterrupt();
  }

  stopOnManualInterrupt() {
    const pauseIfManual = () => {
      if (this.isPlaying) {
        this.pause();
      }
    };
    window.addEventListener('wheel', pauseIfManual, { passive: true });
    window.addEventListener('touchstart', pauseIfManual, { passive: true });
  }

  start() {
    if (this.isPlaying) return;
    if (!this.musicController.hasStarted) {
      this.musicController.startExperience();
    }
    this.isPlaying = true;
    this.lastTime = performance.now();
    this.onToggle?.(true);

    const step = (now) => {
      if (!this.isPlaying) return;
      const dt = (now - this.lastTime) / 1000;
      this.lastTime = now;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 2) {
        this.pause();
        return;
      }

      window.scrollBy(0, this.speedPxPerSec * dt);
      this.rafId = requestAnimationFrame(step);
    };

    this.rafId = requestAnimationFrame(step);
  }

  pause() {
    this.isPlaying = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.onToggle?.(false);
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.start();
    }
    return this.isPlaying;
  }
}
