/**
 * Interactive 3D CSS Birthday Cake component with glowing flickering candles
 * and "20" golden topper (Yellow, Blue, Red & Ivory theme).
 */
export function createBirthdayCake() {
  const el = document.createElement('div');
  el.className = 'cake-3d-wrapper';
  el.innerHTML = `
    <div class="cake-3d-stage" aria-label="Animated 20th birthday cake with glowing candles">
      <div class="cake-glow"></div>
      <div class="cake-topper-20">
        <span>20</span>
      </div>
      <div class="cake-candles">
        ${[0, 1, 2, 3, 4]
          .map(
            (i) => `
          <div class="cake-candle" style="--i:${i}">
            <div class="candle-flame">
              <div class="flame-outer"></div>
              <div class="flame-inner"></div>
            </div>
            <div class="candle-wick"></div>
            <div class="candle-body"></div>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="cake-tier cake-tier-top">
        <div class="cake-icing-drips"></div>
        <div class="cake-sparkles">✦ &nbsp; ✧ &nbsp; ✦</div>
      </div>
      <div class="cake-tier cake-tier-mid">
        <div class="cake-icing-drips"></div>
        <div class="cake-ribbon">Sneha</div>
      </div>
      <div class="cake-tier cake-tier-base">
        <div class="cake-pearls"></div>
      </div>
      <div class="cake-plate"></div>
    </div>
  `;
  return el;
}
