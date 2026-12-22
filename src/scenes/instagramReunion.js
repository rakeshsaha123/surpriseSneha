import gsap from 'gsap';
import { storyData } from '../data/messages.js';
import { enhanceKineticText } from '../animations/textAnimations.js';

export function buildInstagramReunionScene(musicController, cinemaWorld) {
  const section = document.createElement('section');
  section.id = 'chapter-07';
  section.className = 'story-chapter chapter-reunion';

  section.innerHTML = `
    <div class="chapter-container reunion-container">
      <header class="chapter-header reunion-header">
        <span class="chapter-tag tag-gold">${storyData.reunion.tag}</span>
        <h2 class="chapter-title title-light-shadow">${storyData.reunion.title}</h2>
      </header>

      <div class="reunion-lead-lines glass-cinema-panel dark-glass">
        ${storyData.reunion.linesBefore.map((l) => `<p class="reunion-line">${l}</p>`).join('')}
      </div>

      <!-- 3D Smartphone Notification Card hovering over live 3D Galaxy -->
      <div class="phone-3d-stage">
        <div class="phone-3d-device" id="reunion-phone">
          <div class="phone-bezel">
            <div class="phone-speaker"></div>
            <div class="phone-screen">
              <div class="phone-status-bar">
                <span>11:42 PM</span>
                <span>✦ 5G</span>
              </div>

              <div class="insta-notif-card" role="button" tabindex="0" aria-label="Tap to replay Hi.. notification pulse">
                <div class="insta-app-row">
                  <span class="insta-badge-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="2" y="2" width="20" height="20" rx="5"></rect>
                      <circle cx="12" cy="12" r="4"></circle>
                      <circle cx="17.5" cy="6.5" r="1"></circle>
                    </svg>
                  </span>
                  <span class="insta-label">${storyData.reunion.notificationHandle}</span>
                  <span class="insta-time">now</span>
                </div>
                <div class="insta-sender-row">
                  <div class="insta-avatar" aria-hidden="true">SP</div>
                  <div class="insta-msg-content">
                    <strong class="insta-sender">${storyData.reunion.notificationSender}</strong>
                    <p class="insta-exact-hi">${storyData.reunion.exactMessage}</p>
                  </div>
                </div>
              </div>

              <div class="insta-to-wa-morph">
                <span class="morph-pill">Tap notification for galaxy burst ✦</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="reunion-after-lines glass-cinema-panel dark-glass">
        ${storyData.reunion.linesAfter.map((l) => `<p class="reunion-line">${l}</p>`).join('')}
      </div>
    </div>
  `;

  const phone = section.querySelector('#reunion-phone');
  const notifCard = section.querySelector('.insta-notif-card');
  const exactHi = section.querySelector('.insta-exact-hi');

  const triggerNotifEffect = () => {
    musicController?.playEffect('notification', 200);
    musicController?.playEffect('magicalChime', 400);
    cinemaWorld?.triggerReunionPulse();
    gsap.fromTo(
      exactHi,
      { scale: 0.94 },
      { scale: 1.12, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }
    );
  };

  notifCard.addEventListener('click', triggerNotifEffect);
  notifCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerNotifEffect();
    }
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section.querySelector('.phone-3d-stage'),
      start: 'top 72%',
      once: true
    }
  });

  tl.from(phone, {
    y: 65,
    opacity: 0,
    rotateY: -22,
    rotateX: 12,
    scale: 0.88,
    duration: 1.0,
    ease: 'power3.out'
  }).from(notifCard, {
    y: -25,
    scale: 0.88,
    opacity: 0,
    duration: 0.65,
    ease: 'back.out(1.7)',
    onStart: () => {
      musicController?.playEffect('notification', 450);
      musicController?.setSceneMood('reunion', 1.3);
      cinemaWorld?.triggerReunionPulse();
    }
  });

  enhanceKineticText(section);

  return section;
}
