import { Howl, Howler } from 'howler';
import { audioConfig } from '../data/audio.js';
import { soundEngine } from './soundEngine.js';

const STATE_KEY = 'sneha_story_audio_state';

/**
 * Persistent MusicController across all 9 chapters.
 * Uses Howler.js for external MP3 playback and falls back gracefully
 * to the Web Audio API synthesizer if external audio files are missing.
 */
export class MusicController {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this.hasStarted = false;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.6;
    this.bgmHowl = null;
    this.bgmLoaded = false;
    this.bgmFailed = false;
    this.effectHowls = new Map();
    this.effectFailed = new Set();
    this.lastEffectTime = new Map();

    this.restoreSessionState();
    this.render();
    this.preloadAudio();
  }

  restoreSessionState() {
    try {
      const saved = sessionStorage.getItem(STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.volume === 'number') this.volume = parsed.volume;
        if (typeof parsed.isMuted === 'boolean') this.isMuted = parsed.isMuted;
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
    Howler.volume(this.isMuted ? 0 : this.volume);
    soundEngine.setVolume(this.volume);
    soundEngine.setMuted(this.isMuted);
  }

  saveSessionState() {
    try {
      sessionStorage.setItem(
        STATE_KEY,
        JSON.stringify({
          isPlaying: this.isPlaying,
          isMuted: this.isMuted,
          volume: this.volume
        })
      );
    } catch {
      // Ignore
    }
  }

  async checkAudioAvailable(url) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) return false;
      const contentType = res.headers.get('content-type') || '';
      return !contentType.includes('text/html');
    } catch {
      return false;
    }
  }

  async preloadAudio() {
    // Load external background piano via Howler only when an actual audio file exists
    const bgUrl = audioConfig.background.src[0];
    if (bgUrl && (await this.checkAudioAvailable(bgUrl))) {
      this.bgmHowl = new Howl({
        src: audioConfig.background.src,
        loop: audioConfig.background.loop,
        volume: 0,
        preload: true,
        onload: () => {
          this.bgmLoaded = true;
          this.bgmFailed = false;
          if (this.isPlaying) {
            soundEngine.stopSynthMusic();
            this.bgmHowl.play();
            this.bgmHowl.fade(0, this.isMuted ? 0 : audioConfig.background.volume * this.volume, 1400);
          }
        },
        onloaderror: () => {
          this.bgmFailed = true;
        }
      });
    } else {
      this.bgmFailed = true;
    }

    // Preload configured sound effects when present
    await Promise.all(
      Object.entries(audioConfig.effects).map(async ([key, cfg]) => {
        const fxUrl = cfg.src[0];
        if (fxUrl && (await this.checkAudioAvailable(fxUrl))) {
          const howl = new Howl({
            src: cfg.src,
            volume: cfg.volume,
            preload: true,
            onloaderror: () => {
              this.effectFailed.add(key);
            }
          });
          this.effectHowls.set(key, howl);
        } else {
          this.effectFailed.add(key);
        }
      })
    );
  }

  /**
   * Starts music strictly after explicit user interaction.
   */
  startExperience() {
    if (this.hasStarted && this.isPlaying) return;
    this.hasStarted = true;
    this.isPlaying = true;
    soundEngine.ensureContext();

    if (this.bgmLoaded && !this.bgmFailed && this.bgmHowl) {
      if (!this.bgmHowl.playing()) {
        this.bgmHowl.play();
      }
      this.bgmHowl.fade(0, this.isMuted ? 0 : audioConfig.background.volume * this.volume, 1500);
    } else {
      soundEngine.startSynthMusic();
    }

    this.playEffect('magicalChime');
    this.updateUI();
    this.saveSessionState();
  }

  togglePlay() {
    if (!this.hasStarted) {
      this.startExperience();
      return;
    }

    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      if (this.bgmLoaded && !this.bgmFailed && this.bgmHowl) {
        this.bgmHowl.play();
        this.bgmHowl.fade(0, this.isMuted ? 0 : audioConfig.background.volume * this.volume, 800);
      } else {
        soundEngine.startSynthMusic();
      }
    } else {
      if (this.bgmHowl && this.bgmHowl.playing()) {
        this.bgmHowl.fade(this.bgmHowl.volume(), 0, 500);
        setTimeout(() => {
          if (!this.isPlaying && this.bgmHowl) this.bgmHowl.pause();
        }, 520);
      }
      soundEngine.stopSynthMusic();
    }

    this.updateUI();
    this.saveSessionState();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    Howler.mute(this.isMuted);
    soundEngine.setMuted(this.isMuted);
    if (this.bgmHowl && this.bgmLoaded && this.isPlaying) {
      this.bgmHowl.volume(this.isMuted ? 0 : audioConfig.background.volume * this.volume);
    }
    this.updateUI();
    this.saveSessionState();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
      Howler.mute(false);
      soundEngine.setMuted(false);
    }
    Howler.volume(this.isMuted ? 0 : this.volume);
    soundEngine.setVolume(this.volume);
    if (this.bgmHowl && this.bgmLoaded && this.isPlaying) {
      this.bgmHowl.volume(this.isMuted ? 0 : audioConfig.background.volume * this.volume);
    }
    this.updateUI();
    this.saveSessionState();
  }

  setSceneMood(mood, volumeMultiplier = 1) {
    soundEngine.setMood(mood);
    if (this.bgmHowl && this.bgmLoaded && this.isPlaying && !this.isMuted) {
      const target = Math.min(1, audioConfig.background.volume * this.volume * volumeMultiplier);
      this.bgmHowl.fade(this.bgmHowl.volume(), target, 1200);
    }
  }

  playEffect(name, cooldownMs = 350) {
    if (!this.hasStarted || this.isMuted) return;
    const now = performance.now();
    const last = this.lastEffectTime.get(name) || 0;
    if (now - last < cooldownMs) return;
    this.lastEffectTime.set(name, now);

    const howl = this.effectHowls.get(name);
    if (howl && !this.effectFailed.has(name) && howl.state() === 'loaded') {
      const cfg = audioConfig.effects[name];
      howl.volume((cfg?.volume ?? 0.5) * this.volume);
      howl.play();
    } else {
      soundEngine.playSynthEffect(name);
    }
  }

  render() {
    if (!this.mountEl) return;
    this.mountEl.innerHTML = `
      <div class="music-controller" role="region" aria-label="Story soundtrack controls">
        <button type="button" class="mc-btn mc-play" aria-label="Play or pause background music" title="Play / Pause Music">
          <span class="mc-bars" aria-hidden="true">
            <i></i><i></i><i></i>
          </span>
          <span class="mc-play-label">Music</span>
        </button>
        <button type="button" class="mc-btn mc-mute" aria-label="Mute or unmute audio" title="Mute / Unmute">
          <svg class="mc-icon-vol" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path class="mc-wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            <path class="mc-wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
          </svg>
        </button>
        <div class="mc-slider-wrap">
          <input type="range" class="mc-volume" min="0" max="1" step="0.02" value="${this.volume}" aria-label="Music volume" />
        </div>
      </div>
    `;

    this.playBtn = this.mountEl.querySelector('.mc-play');
    this.playLabel = this.mountEl.querySelector('.mc-play-label');
    this.muteBtn = this.mountEl.querySelector('.mc-mute');
    this.volInput = this.mountEl.querySelector('.mc-volume');
    this.container = this.mountEl.querySelector('.music-controller');

    this.playBtn.addEventListener('click', () => this.togglePlay());
    this.muteBtn.addEventListener('click', () => this.toggleMute());
    this.volInput.addEventListener('input', (e) => this.setVolume(parseFloat(e.target.value)));
    this.updateUI();
  }

  updateUI() {
    if (!this.container) return;
    this.container.classList.toggle('is-playing', this.isPlaying && !this.isMuted);
    this.container.classList.toggle('is-muted', this.isMuted);
    if (this.playLabel) {
      this.playLabel.textContent = this.isPlaying ? 'Playing' : 'Paused';
    }
    if (this.volInput) {
      this.volInput.value = String(this.isMuted ? 0 : this.volume);
    }
  }
}
