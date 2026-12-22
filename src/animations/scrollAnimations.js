import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Maps current scrollY directly to exact chapter index + intra-chapter progress (0..8)
 * so CinemaWorld always frames the active chapter's 3D set accurately.
 */
export function setupScrollInfrastructure(progressIndicator, musicController, cinemaWorld) {
  ScrollTrigger.config({
    ignoreMobileResize: true
  });

  const sections = [...document.querySelectorAll('.story-chapter')];

  const moodMap = {
    'chapter-01': { mood: 'dreamy', vol: 1.0 },
    'chapter-02': { mood: 'playful', vol: 0.95 },
    'chapter-03': { mood: 'playful', vol: 1.0 },
    'chapter-04': { mood: 'reflective', vol: 0.85 },
    'chapter-05': { mood: 'dreamy', vol: 1.0 },
    'chapter-06': { mood: 'reflective', vol: 0.72 },
    'chapter-07': { mood: 'reunion', vol: 1.25 },
    'chapter-08': { mood: 'dreamy', vol: 1.05 },
    'chapter-09': { mood: 'celebration', vol: 1.15 }
  };

  const updateCinemaScroll = () => {
    if (!sections.length) return;
    const focusY = window.scrollY + window.innerHeight * 0.35;
    let chapterFloat = 0;

    for (let i = 0; i < sections.length - 1; i++) {
      const currTop = sections[i].offsetTop;
      const nextTop = sections[i + 1].offsetTop;
      if (focusY >= currTop && focusY < nextTop) {
        const span = Math.max(1, nextTop - currTop);
        chapterFloat = i + (focusY - currTop) / span;
        break;
      }
      if (focusY >= sections[sections.length - 1].offsetTop) {
        chapterFloat = sections.length - 1;
      }
    }

    const norm = Math.max(0, Math.min(1, chapterFloat / Math.max(1, sections.length - 1)));
    cinemaWorld?.setScrollProgress(norm);
  };

  window.addEventListener('scroll', updateCinemaScroll, { passive: true });
  window.addEventListener('resize', updateCinemaScroll, { passive: true });
  updateCinemaScroll();

  sections.forEach((sec, index) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onEnter: () => {
        progressIndicator?.setActive(index);
        cinemaWorld?.setActiveChapter(index);
        const m = moodMap[sec.id];
        if (m && musicController) {
          musicController.setSceneMood(m.mood, m.vol);
        }
      },
      onEnterBack: () => {
        progressIndicator?.setActive(index);
        cinemaWorld?.setActiveChapter(index);
        const m = moodMap[sec.id];
        if (m && musicController) {
          musicController.setSceneMood(m.mood, m.vol);
        }
      }
    });
  });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}
