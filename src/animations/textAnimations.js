import gsap from 'gsap';

/**
 * Kinetic 3D word-by-word & typewriter text animations for dynamic storytelling.
 */
export function typewriterReveal(el, text, duration = 1.5) {
  if (!el) return gsap.timeline();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    el.textContent = text;
    return gsap.timeline();
  }

  el.textContent = '';
  const state = { count: 0 };
  return gsap.to(state, {
    count: text.length,
    duration,
    ease: 'none',
    onUpdate: () => {
      el.textContent = text.slice(0, Math.round(state.count));
    }
  });
}

/**
 * Splits lines into kinetic 3D-animated words that sweep in smoothly on scroll.
 */
export function enhanceKineticText(container, selector = '.story-line, .birthday-para, .trust-line, .reunion-line') {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const elements = [...container.querySelectorAll(selector)];

  elements.forEach((el) => {
    if (el.dataset.kineticDone) return;
    el.dataset.kineticDone = 'true';
    const raw = el.textContent.trim();
    if (!raw || prefersReduced) return;

    const words = raw.split(/\s+/);
    el.innerHTML = words
      .map((w) => `<span class="k-word-wrap"><span class="k-word">${w}</span></span>`)
      .join(' ');
  });

  if (prefersReduced || !elements.length) return;

  elements.forEach((el, idx) => {
    const wordSpans = el.querySelectorAll('.k-word');
    if (!wordSpans.length) return;

    gsap.from(wordSpans, {
      yPercent: 115,
      rotateX: -38,
      opacity: 0,
      duration: 0.72,
      stagger: 0.032,
      delay: Math.min(idx * 0.08, 0.35),
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true
      }
    });
  });
}
