/**
 * Replay button for Chapter 09 that gracefully returns the visitor to Chapter 01.
 */
export function createReplayButton(label, onReplay) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'replay-story-btn';
  btn.innerHTML = `
    <span class="replay-glow"></span>
    <span class="replay-text">${label}</span>
  `;
  btn.addEventListener('click', () => {
    if (typeof onReplay === 'function') onReplay();
  });
  return btn;
}
