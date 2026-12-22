/**
 * Web Audio API emotional piano & memory sound-effect synthesizer.
 * Serves as an instant, zero-dependency fallback when external MP3 files are
 * not yet supplied in `public/audio/`.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isPlayingMusic = false;
    this.isMuted = false;
    this.volume = 0.55;
    this.loopTimer = null;
    this.stepIndex = 0;
    this.mood = 'dreamy'; // 'dreamy' | 'playful' | 'reflective' | 'reunion' | 'celebration'

    // Warm Fmaj7 - G6 - Em7 - Am9 arpeggio frequencies (Hz)
    this.moodProgressions = {
      dreamy: [
        [174.61, 261.63, 329.63, 440.0, 523.25], // Fmaj7
        [196.0, 293.66, 329.63, 493.88, 587.33], // G6
        [164.81, 246.94, 329.63, 392.0, 493.88], // Em7
        [220.0, 261.63, 329.63, 493.88, 659.25]  // Am9
      ],
      playful: [
        [261.63, 329.63, 392.0, 523.25, 659.25], // Cmaj
        [220.0, 261.63, 329.63, 440.0, 523.25],  // Am
        [174.61, 220.0, 261.63, 349.23, 440.0],  // F
        [196.0, 246.94, 293.66, 392.0, 493.88]   // G
      ],
      reflective: [
        [146.83, 220.0, 261.63, 349.23], // Dm7
        [164.81, 246.94, 293.66, 392.0], // Em7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [130.81, 196.0, 246.94, 329.63]  // Cmaj7
      ],
      reunion: [
        [174.61, 261.63, 349.23, 440.0, 523.25, 659.25],
        [196.0, 293.66, 392.0, 493.88, 587.33, 783.99],
        [220.0, 329.63, 440.0, 523.25, 659.25, 880.0],
        [261.63, 329.63, 392.0, 493.88, 659.25, 783.99]
      ],
      celebration: [
        [261.63, 329.63, 392.0, 493.88, 587.33],
        [196.0, 293.66, 392.0, 493.88, 659.25],
        [220.0, 329.63, 440.0, 523.25, 659.25],
        [174.61, 261.63, 349.23, 440.0, 587.33]
      ]
    };
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.38;

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.65;

    // Gentle lowpass filter for warm felt-piano tone
    this.pianoFilter = this.ctx.createBiquadFilter();
    this.pianoFilter.type = 'lowpass';
    this.pianoFilter.frequency.value = 2100;

    // Subtle stereo delay tail for dreamy atmosphere
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.32;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.25;

    this.musicGain.connect(this.pianoFilter);
    this.pianoFilter.connect(this.masterGain);
    this.pianoFilter.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.masterGain);

    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    return true;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  setMood(mood) {
    if (this.moodProgressions[mood]) {
      this.mood = mood;
    }
  }

  playPianoNote(freq, duration = 2.6, gainAmount = 0.14, delayOffset = 0) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime + delayOffset;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.18;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(gainAmount, now + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(gainAmount * 0.45, now + 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(noteGain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(noteGain);
    noteGain.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  startSynthMusic() {
    if (!this.ensureContext()) return;
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;

    const tick = () => {
      if (!this.isPlayingMusic) return;
      const chords = this.moodProgressions[this.mood] || this.moodProgressions.dreamy;
      const chordIdx = Math.floor(this.stepIndex / 4) % chords.length;
      const noteIdx = this.stepIndex % chords[chordIdx].length;
      const chord = chords[chordIdx];

      // Bass note at start of each bar
      if (this.stepIndex % 4 === 0) {
        this.playPianoNote(chord[0] * 0.5, 3.4, 0.16, 0);
      }

      const tempoMs = this.mood === 'reflective' ? 880 : this.mood === 'reunion' ? 620 : 720;
      const noteGain = this.mood === 'reflective' ? 0.09 : this.mood === 'reunion' ? 0.15 : 0.12;
      this.playPianoNote(chord[noteIdx], 2.5, noteGain, 0);

      // Gentle upper sparkle during reunion or celebration
      if ((this.mood === 'reunion' || this.mood === 'celebration') && this.stepIndex % 2 === 1) {
        const highNote = chord[chord.length - 1] * 1.5;
        if (highNote < 1400) {
          this.playPianoNote(highNote, 1.8, 0.045, 0.15);
        }
      }

      this.stepIndex += 1;
      this.loopTimer = window.setTimeout(tick, tempoMs);
    };

    tick();
  }

  stopSynthMusic() {
    this.isPlayingMusic = false;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  playSynthEffect(name) {
    if (this.isMuted) return;
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    switch (name) {
      case 'pageTurn': {
        this.playNoiseBurst(0.22, 1400, 0.12);
        this.playTone(440, 587, 0.18, 'sine', 0.04, 0.04);
        break;
      }
      case 'notification': {
        // Signature two-note glowing ping for "Hi.."
        this.playTone(783.99, 783.99, 0.25, 'sine', 0.16, 0);
        this.playTone(1046.5, 1046.5, 0.45, 'sine', 0.18, 0.11);
        this.playTone(1567.98, 1567.98, 0.55, 'triangle', 0.06, 0.14);
        break;
      }
      case 'whatsappPop': {
        this.playTone(480, 740, 0.11, 'sine', 0.11, 0);
        break;
      }
      case 'cameraClick': {
        this.playNoiseBurst(0.045, 2800, 0.18);
        this.playTone(320, 140, 0.06, 'triangle', 0.1, 0.02);
        break;
      }
      case 'magicalChime': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((n, idx) => {
          this.playTone(n, n, 0.55, 'sine', 0.075, idx * 0.07);
        });
        break;
      }
      case 'clockTick': {
        this.playTone(900, 500, 0.035, 'triangle', 0.08, 0);
        break;
      }
      case 'pencilDraw': {
        this.playNoiseBurst(0.16, 3200, 0.06);
        break;
      }
      case 'tiffinPop': {
        this.playTone(340, 680, 0.14, 'sine', 0.12, 0);
        this.playTone(880, 1174, 0.22, 'triangle', 0.07, 0.07);
        break;
      }
      case 'confetti': {
        this.playNoiseBurst(0.16, 2200, 0.16);
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          this.playTone(n, n * 1.02, 0.35, 'triangle', 0.09, i * 0.04);
        });
        break;
      }
      case 'fireworks': {
        // Launch + warm low boom + crackle sparkles
        this.playTone(220, 620, 0.25, 'sine', 0.06, 0);
        this.playNoiseBurst(0.32, 320, 0.24, 0.2);
        [1100, 1480, 1760].forEach((freq, i) => {
          this.playTone(freq, freq * 0.85, 0.18, 'sine', 0.05, 0.26 + i * 0.06);
        });
        break;
      }
      default: {
        this.playTone(587.33, 587.33, 0.3, 'sine', 0.08, 0);
      }
    }

    return now;
  }

  playTone(freqStart, freqEnd, duration, type, gainVal, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + duration);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  playNoiseBurst(duration, filterFreq, gainVal, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + duration + 0.02);
  }
}

export const soundEngine = new SoundEngine();
