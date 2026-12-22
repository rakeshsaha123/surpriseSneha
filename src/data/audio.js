/**
 * Centralised audio configuration for background music and memory sound effects.
 * Drop your custom MP3 files into `public/audio/background/` and `public/audio/effects/`
 * using these filenames, or update the paths here.
 *
 * If an audio file is not yet provided or fails to load, the built-in Web Audio API
 * emotional piano & sound-effect synthesizer automatically steps in so every memory
 * still has sound without errors.
 */
export const audioConfig = {
  background: {
    id: 'dreamy-piano',
    src: ['/audio/background/dreamy-piano.mp3'],
    volume: 0.42,
    loop: true
  },
  effects: {
    pageTurn: {
      src: ['/audio/effects/page-turn.mp3'],
      volume: 0.45
    },
    notification: {
      src: ['/audio/effects/notification.mp3'],
      volume: 0.65
    },
    cameraClick: {
      src: ['/audio/effects/camera-click.mp3'],
      volume: 0.45
    },
    magicalChime: {
      src: ['/audio/effects/magical-chime.mp3'],
      volume: 0.5
    },
    confetti: {
      src: ['/audio/effects/confetti.mp3'],
      volume: 0.55
    },
    fireworks: {
      src: ['/audio/effects/fireworks.mp3'],
      volume: 0.55
    },
    clockTick: {
      src: ['/audio/effects/clock-tick.mp3'],
      volume: 0.35
    },
    pencilDraw: {
      src: ['/audio/effects/pencil-draw.mp3'],
      volume: 0.35
    },
    whatsappPop: {
      src: ['/audio/effects/whatsapp-pop.mp3'],
      volume: 0.4
    },
    tiffinPop: {
      src: ['/audio/effects/tiffin-pop.mp3'],
      volume: 0.45
    }
  }
};
