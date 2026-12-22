import gsap from 'gsap';

/**
 * Reusable scene transition utilities (smooth page-turn sound & 3D depth reveals).
 */
export function createChapterEntrance(sectionEl, targets, options = {}) {
  const { start = 'top 76%', sound = null, musicController = null } = options;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sectionEl,
      start,
      once: true,
      onEnter: () => {
        if (sound && musicController) {
          musicController.playEffect(sound, 900);
        }
      }
    }
  });

  if (targets && targets.length) {
    tl.from(targets, {
      y: 36,
      opacity: 0,
      rotateX: 8,
      duration: 0.9,
      stagger: 0.14,
      ease: 'power3.out',
      clearProps: 'transform'
    });
  }

  return tl;
}
