/**
 * High-visibility Canvas particle engine for glowing fireworks, rockets,
 * confetti, stars, and floating dust.
 */
export class AmbientParticleCanvas {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = options.mode || 'celebration';
    this.isMobile = window.innerWidth < 768;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.particles = [];
    this.confetti = [];
    this.fireworks = [];
    this.running = false;
    this.rafId = null;

    this.resize();
    this.initParticles();
    this.observeVisibility();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = rect && rect.width > 0 ? rect.width : window.innerWidth;
    const h = rect && rect.height > 0 ? rect.height : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.isMobile = window.innerWidth < 768;
  }

  initParticles() {
    const baseCount = this.isMobile ? 28 : 55;
    const colors = ['#FFD166', '#4EA8DE', '#EF476F', '#FFFFFF'];

    this.particles = Array.from({ length: baseCount }, () => ({
      x: Math.random() * (this.width || 800),
      y: Math.random() * (this.height || 800),
      z: Math.random() * 0.9 + 0.1,
      r: Math.random() * 2.2 + 1.0,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.25 - 0.08,
      alpha: Math.random() * 0.65 + 0.25,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  observeVisibility() {
    if (!('IntersectionObserver' in window)) {
      this.start();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.resize();
            this.start();
          } else {
            this.stop();
          }
        });
      },
      { threshold: 0.01 }
    );
    observer.observe(this.canvas);
  }

  launchConfetti(originYRatio = 0.35) {
    if (this.reducedMotion) return;
    this.start();
    const count = this.isMobile ? 55 : 110;
    const colors = ['#FFD166', '#4EA8DE', '#EF476F', '#F7B801', '#2B59C3', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: this.width * (0.2 + Math.random() * 0.6),
        y: this.height * originYRatio,
        vx: (Math.random() - 0.5) * 11,
        vy: -(Math.random() * 10 + 4),
        w: Math.random() * 9 + 5,
        h: Math.random() * 6 + 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.26,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1
      });
    }
  }

  launchFirework(xNorm = Math.random() * 0.72 + 0.14, yNorm = Math.random() * 0.26 + 0.08) {
    if (this.reducedMotion) return;
    this.start();
    const cx = this.width * xNorm;
    const cy = Math.min(this.height * yNorm, 420);
    const count = this.isMobile ? 38 : 68;
    const palette = ['#FFD166', '#EF476F', '#4EA8DE', '#FF9F1C', '#FFFFFF', '#F7B801'];
    const baseColor = palette[Math.floor(Math.random() * palette.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const speed = Math.random() * 4.8 + 1.8;
      this.fireworks.push({
        x: cx,
        y: cy,
        prevX: cx,
        prevY: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 2.8 + 1.5,
        alpha: 1,
        color: i % 3 === 0 ? '#FFD166' : i % 3 === 1 ? '#FFFFFF' : baseColor
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  draw() {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!this.reducedMotion) {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        p.phase += p.twinkleSpeed;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * twinkle));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.65 + p.z * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.17;
      c.vx *= 0.99;
      c.rot += c.vRot;
      c.alpha -= 0.004;
      if (c.alpha <= 0 || c.y > height + 40) {
        this.confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    // Draw vibrant glowing fireworks with spark trails
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const f = this.fireworks[i];
      f.prevX = f.x;
      f.prevY = f.y;
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.055;
      f.vx *= 0.972;
      f.vy *= 0.972;
      f.alpha -= 0.013;
      if (f.alpha <= 0) {
        this.fireworks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = f.alpha;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = f.r * 0.9;
      ctx.beginPath();
      ctx.moveTo(f.prevX, f.prevY);
      ctx.lineTo(f.x, f.y);
      ctx.stroke();

      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }
}
