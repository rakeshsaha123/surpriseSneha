import gsap from 'gsap';

/**
 * Reveals Polaroid photo frames with 3D rotation and subtle float.
 */
export function animatePhotoReveal(frameEl, triggerEl, delay = 0) {
  if (!frameEl) return;
  return gsap.from(frameEl, {
    opacity: 0,
    y: 45,
    scale: 0.9,
    rotateY: -18,
    rotateZ: -8,
    duration: 1.05,
    delay,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: triggerEl || frameEl,
      start: 'top 80%',
      once: true
    }
  });
}
