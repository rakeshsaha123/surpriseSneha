import gsap from 'gsap';

/**
 * Interactive 3D Gift Box & Sealed Letter dispenser.
 * Every tap opens one real incident/quote card in order, with clear
 * "Tap on the Gift or Letter" guidance on desktop and mobile.
 */
export function createMemoryGiftBox(letters = [], musicController, onMilestoneTap) {
  const wrapper = document.createElement('section');
  wrapper.className = 'gift-letters-section';
  wrapper.setAttribute('aria-label', 'Interactive Memory Gift Box and Letters');

  let currentIndex = -1;

  wrapper.innerHTML = `
    <div class="gift-section-header">
      <span class="gift-kicker">Interactive Memory Keepsake</span>
      <h3 class="gift-heading">A Gift Box Full of Our Memories</h3>
      <p class="gift-instruction">
        👆 <strong>Tap on the Gift Box or Letter</strong> below — every tap reveals one memory incident!
      </p>
    </div>

    <div class="gift-interactive-stage">
      <!-- Interactive 3D Gift Box + Emerging Letter -->
      <div class="gift-tap-zone" role="button" tabindex="0" aria-label="Tap on the gift box or letter to reveal the next memory">
        <div class="tap-pointer-badge">
          <span class="tap-hand" aria-hidden="true">👆</span>
          <span class="tap-badge-text">Tap on the Gift or Letter!</span>
        </div>

        <div class="gift-box-3d" id="memory-gift-box">
          <div class="gift-sparkles" aria-hidden="true">✦ ✧ ✦</div>
          <div class="gift-lid-3d">
            <div class="gift-bow">
              <span class="bow-loop bow-left"></span>
              <span class="bow-loop bow-right"></span>
              <span class="bow-knot"></span>
            </div>
            <div class="gift-lid-ribbon"></div>
          </div>
          <div class="gift-body-3d">
            <div class="gift-ribbon-v"></div>
            <div class="gift-ribbon-h"></div>
            <span class="gift-tag-label">For Sneha</span>
          </div>
        </div>

        <div class="sealed-letter-3d" id="memory-sealed-letter">
          <div class="envelope-flap"></div>
          <div class="envelope-seal">❤</div>
          <div class="envelope-label">Tap Letter<br/>(<span class="letter-count-pill">0 / ${letters.length}</span>)</div>
        </div>
      </div>

      <!-- Active Revealed Incident Letter Card -->
      <div class="gift-letter-display" aria-live="polite">
        <div class="incident-card-empty">
          <p class="incident-empty-title">Sealed with ${letters.length} real memories from our journey</p>
          <p class="incident-empty-sub">Tap the Gift Box or Letter to open <strong>Incident #1</strong>!</p>
        </div>
      </div>
    </div>

    <div class="gift-progress-bar-row">
      <span class="gift-progress-text">Opened: <strong class="opened-count">0</strong> of ${letters.length} memory letters</span>
      <button type="button" class="gift-reset-btn" hidden>↺ Wrap Gift &amp; Replay Letters</button>
    </div>

    <!-- Trail of opened incident mini-cards -->
    <div class="opened-letters-trail" aria-label="Opened memory letters"></div>
  `;

  const tapZone = wrapper.querySelector('.gift-tap-zone');
  const giftBox = wrapper.querySelector('#memory-gift-box');
  const giftLid = wrapper.querySelector('.gift-lid-3d');
  const letterEl = wrapper.querySelector('#memory-sealed-letter');
  const countPill = wrapper.querySelector('.letter-count-pill');
  const displayEl = wrapper.querySelector('.gift-letter-display');
  const openedCountEl = wrapper.querySelector('.opened-count');
  const resetBtn = wrapper.querySelector('.gift-reset-btn');
  const trailEl = wrapper.querySelector('.opened-letters-trail');
  const tapBadgeText = wrapper.querySelector('.tap-badge-text');

  const renderIncidentCard = (item, idx) => {
    const isLast = idx === letters.length - 1;
    displayEl.innerHTML = `
      <article class="incident-card-pop ${isLast ? 'is-finale-letter' : ''}">
        <div class="incident-card-top">
          <span class="incident-num">Incident #${item.number}</span>
          <span class="incident-badge">${item.badge}</span>
        </div>
        <h4 class="incident-title">${item.title}</h4>
        <p class="incident-message">${item.message}</p>
        <blockquote class="incident-quote">${item.quote}</blockquote>
        <div class="incident-next-hint">
          ${
            isLast
              ? '🎉 All memory letters opened! Tap Reset below to unwrap them again.'
              : `👆 Tap the Gift or Letter again for Incident #${letters[idx + 1].number}`
          }
        </div>
      </article>
    `;

    gsap.fromTo(
      displayEl.querySelector('.incident-card-pop'),
      { y: 28, scale: 0.88, rotateX: -18, opacity: 0 },
      { y: 0, scale: 1, rotateX: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }
    );
  };

  const appendTrailChip = (item, idx) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'trail-letter-chip';
    chip.innerHTML = `<span>#${item.number}</span> ${item.badge}`;
    chip.addEventListener('click', () => {
      musicController?.playEffect('pageTurn', 200);
      renderIncidentCard(item, idx);
    });
    trailEl.appendChild(chip);
    gsap.from(chip, { scale: 0.7, opacity: 0, duration: 0.35, ease: 'back.out(1.6)' });
  };

  const openNextIncident = () => {
    if (!letters.length) return;
    if (currentIndex >= letters.length - 1) {
      // Loop back cleanly or shake gently with chime
      currentIndex = -1;
      trailEl.innerHTML = '';
    }

    currentIndex += 1;
    const item = letters[currentIndex];
    const openedNum = currentIndex + 1;

    // Sound effects
    musicController?.playEffect(currentIndex === letters.length - 1 ? 'confetti' : 'pageTurn', 180);
    setTimeout(() => musicController?.playEffect('magicalChime', 220), 120);

    // Animate 3D gift lid popping open + letter jumping
    gsap.timeline()
      .to(giftLid, { y: -22, rotateZ: -16, duration: 0.28, ease: 'back.out(2)' })
      .to(letterEl, { y: -16, scale: 1.08, rotateZ: 4, duration: 0.26, ease: 'back.out(1.8)' }, '<')
      .to(giftLid, { y: 0, rotateZ: 0, duration: 0.38, ease: 'bounce.out' })
      .to(letterEl, { y: 0, scale: 1, rotateZ: 0, duration: 0.32, ease: 'power2.out' }, '<');

    gsap.fromTo(giftBox, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' });

    countPill.textContent = `${openedNum} / ${letters.length}`;
    openedCountEl.textContent = String(openedNum);
    tapBadgeText.textContent =
      openedNum < letters.length
        ? `Tap for Incident #${letters[currentIndex + 1].number}!`
        : 'All Opened! Tap to Replay 🎁';

    resetBtn.hidden = false;

    renderIncidentCard(item, currentIndex);
    appendTrailChip(item, currentIndex);
    onMilestoneTap?.(item, currentIndex);
  };

  tapZone.addEventListener('click', openNextIncident);
  tapZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openNextIncident();
    }
  });

  resetBtn.addEventListener('click', () => {
    currentIndex = -1;
    trailEl.innerHTML = '';
    countPill.textContent = `0 / ${letters.length}`;
    openedCountEl.textContent = '0';
    tapBadgeText.textContent = 'Tap on the Gift or Letter!';
    resetBtn.hidden = true;
    displayEl.innerHTML = `
      <div class="incident-card-empty">
        <p class="incident-empty-title">Sealed with ${letters.length} real memories from our journey</p>
        <p class="incident-empty-sub">Tap the Gift Box or Letter to open <strong>Incident #1</strong>!</p>
      </div>
    `;
    musicController?.playEffect('pageTurn', 200);
  });

  return wrapper;
}
