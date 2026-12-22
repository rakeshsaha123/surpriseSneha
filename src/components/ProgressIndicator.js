import { storyData } from '../data/messages.js';

/**
 * Subtle chapter progress indicator along the side (desktop) / bottom edge (mobile).
 */
export class ProgressIndicator {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this.chapters = storyData.chapters;
    this.activeIndex = 0;
    this.render();
  }

  render() {
    if (!this.mountEl) return;
    this.mountEl.innerHTML = `
      <nav class="story-progress" aria-label="Story chapters progress">
        <div class="sp-track"><div class="sp-fill"></div></div>
        <ul class="sp-list">
          ${this.chapters
            .map(
              (ch, i) => `
            <li class="sp-item ${i === 0 ? 'is-active' : ''}" data-chapter="${ch.id}" data-index="${i}">
              <button type="button" class="sp-dot" aria-label="Jump to Chapter ${ch.number}: ${ch.shortLabel}">
                <span class="sp-dot-core"></span>
              </button>
              <span class="sp-tooltip">${ch.number} · ${ch.shortLabel}</span>
            </li>
          `
            )
            .join('')}
        </ul>
      </nav>
    `;

    this.fillEl = this.mountEl.querySelector('.sp-fill');
    this.items = [...this.mountEl.querySelectorAll('.sp-item')];

    this.items.forEach((item) => {
      const btn = item.querySelector('.sp-dot');
      btn.addEventListener('click', () => {
        const target = document.getElementById(item.dataset.chapter);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  setActive(index) {
    this.activeIndex = index;
    const pct = (index / Math.max(1, this.chapters.length - 1)) * 100;
    if (this.fillEl) {
      this.fillEl.style.height = `${pct}%`;
    }
    this.items.forEach((item, idx) => {
      item.classList.toggle('is-active', idx === index);
      item.classList.toggle('is-passed', idx < index);
    });
  }
}
