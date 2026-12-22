const BASE = import.meta.env.BASE_URL || '/';
const withBase = (relPath) => `${BASE}${relPath.replace(/^\/+/, '')}`;

/**
 * Centralised audio configuration for background music and memory sound effects.
 * Drop your custom MP3 files into `public/audio/background/` and `public/audio/effects/`
 * using these filenames, or update the paths here.
 */
export const audioConfig = {
  background: {
    id: 'dreamy-piano',
    src: [withBase('audio/background/dreamy-piano.mp3')],
    volume: 0.42,
    loop: true
  },
  effects: {
    pageTurn: {
      src: [withBase('audio/effects/page-turn.mp3')],
      volume: 0.45
    },
    notification: {
      src: [withBase('audio/effects/notification.mp3')],
      volume: 0.65
    },
    cameraClick: {
      src: [withBase('audio/effects/camera-click.mp3')],
      volume: 0.45
    },
    magicalChime: {
      src: [withBase('audio/effects/magical-chime.mp3')],
      volume: 0.5
    },
    confetti: {
      src: [withBase('audio/effects/confetti.mp3')],
      volume: 0.55
    },
    fireworks: {
      src: [withBase('audio/effects/fireworks.mp3')],
      volume: 0.55
    },
    clockTick: {
      src: [withBase('audio/effects/clock-tick.mp3')],
      volume: 0.35
    },
    pencilDraw: {
      src: [withBase('audio/effects/pencil-draw.mp3')],
      volume: 0.35
    },
    whatsappPop: {
      src: [withBase('audio/effects/whatsapp-pop.mp3')],
      volume: 0.4
    },
    tiffinPop: {
      src: [withBase('audio/effects/tiffin-pop.mp3')],
      volume: 0.45
    }
  }
};
