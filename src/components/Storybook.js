/**
 * 3D CSS Storybook component for Chapter 01.
 */
export function createStorybook() {
  const el = document.createElement('div');
  el.className = 'storybook-stage';
  el.innerHTML = `
    <div class="storybook-3d" id="opening-storybook">
      <div class="sb-shadow"></div>
      <div class="sb-back-cover"></div>
      <div class="sb-pages-stack">
        <div class="sb-page sb-page-right">
          <div class="sb-page-ornament">✦</div>
          <p class="sb-page-script">Chapter I — IX</p>
          <h2 class="sb-page-title">The Story That Never Ended</h2>
          <p class="sb-page-sub">For Sneha Paul • 26 Dec 2026</p>
          <div class="sb-page-flourish">❦</div>
        </div>
        <div class="sb-page sb-page-left">
          <div class="sb-page-watermark">20</div>
          <p class="sb-page-quote">"Some friendships don't end.<br/>They simply wait for another chapter."</p>
        </div>
      </div>
      <div class="sb-front-cover">
        <div class="sb-cover-border">
          <span class="sb-cover-star">✦</span>
          <span class="sb-cover-kicker">A Cinematic Memory</span>
          <strong class="sb-cover-title">The Story<br/>That Never<br/>Ended</strong>
          <span class="sb-cover-recipient">Dedicated to Sneha Paul</span>
          <span class="sb-cover-year">2006 — 2026</span>
        </div>
      </div>
      <div class="sb-spine"></div>
    </div>
  `;
  return el;
}
