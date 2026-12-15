/**
 * KH Learn-Lab 视觉层
 *
 * 纯原生实现，无第三方依赖：
 * - 低密度粒子背景（canvas），缓慢漂移 + 轻微指针视差；
 * - DPR 上限 2，移动端自动减量，页面隐藏时暂停，prefers-reduced-motion 只画静态一帧；
 * - 没有 canvas 或取不到 2d 上下文时直接放弃，背景由 CSS 渐变兜底；
 * - IntersectionObserver 做 200–400ms 的轻量入场，reduced-motion 下直接显示。
 *
 * 粒子只做氛围，画布固定在内容下层，不拦截指针事件。
 */

const DPR_CAP = 2;
const ACCENT_RATIO = 0.12;
const MOBILE_BREAKPOINT = 720;
const MAX_PARALLAX = 14; // px

let started = false;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function particleCount(width, height) {
  const area = width * height;
  const mobile = width < MOBILE_BREAKPOINT;
  const base = Math.round(area / 32000);
  if (mobile) return Math.max(12, Math.min(26, Math.round(base * 0.5)));
  return Math.max(24, Math.min(72, base));
}

function makeParticle(width, height) {
  const accent = Math.random() < ACCENT_RATIO;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.6 + 0.6,
    // 缓慢上浮 + 侧向摆动，px / 秒
    vx: (Math.random() - 0.5) * 6,
    vy: -(6 + Math.random() * 14),
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.16 + Math.random() * 0.24,
    alpha: Math.random() * 0.36 + 0.16,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.4 + 0.18,
    accent,
  };
}

/**
 * 启动粒子背景。
 * @param {HTMLCanvasElement} canvas
 * @returns {{ destroy: () => void } | null}
 */
export function initParticleField(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;

  const context = canvas.getContext('2d');
  if (!context) return null;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let frameId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let running = false;
  let reduced = prefersReducedMotion();
  let resizeTimer = 0;

  // 指针视差：目标值与当前值分开，逐步逼近
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = particleCount(width, height);
    if (particles.length > target) {
      particles.length = target;
    }
    while (particles.length < target) {
      particles.push(makeParticle(width, height));
    }

    particles.forEach((particle) => {
      particle.x = Math.min(particle.x, width);
      particle.y = Math.min(particle.y, height);
    });

    if (reduced) draw(0);
  }

  function draw(deltaSeconds) {
    context.clearRect(0, 0, width, height);

    particles.forEach((particle) => {
      if (deltaSeconds > 0) {
        particle.sway += particle.swaySpeed * deltaSeconds;
        particle.x += (particle.vx + Math.sin(particle.sway) * 4) * deltaSeconds;
        particle.y += particle.vy * deltaSeconds;
        particle.phase += particle.speed * deltaSeconds;

        const margin = 24;
        if (particle.x < -margin) particle.x = width + margin;
        if (particle.x > width + margin) particle.x = -margin;
        if (particle.y < -margin) {
          particle.y = height + margin;
          particle.x = Math.random() * width;
        }
        if (particle.y > height + margin) particle.y = -margin;
      }

      const shimmer = 0.74 + 0.26 * Math.sin(particle.phase);
      const alpha = Math.max(0, particle.alpha * shimmer);
      const color = particle.accent ? '224, 189, 131' : '244, 239, 230';

      context.beginPath();
      context.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
      context.arc(particle.x + pointerX, particle.y + pointerY, particle.r, 0, Math.PI * 2);
      context.fill();
    });
  }

  function tick(now) {
    if (!running) return;

    if (!lastTime) lastTime = now;
    // 限制单帧步长，标签页切回时不会瞬移
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += delta;

    const ease = 0.045;
    pointerX += (pointerTargetX - pointerX) * ease;
    pointerY += (pointerTargetY - pointerY) * ease;

    draw(delta);
    frameId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (running || reduced) return;
    running = true;
    lastTime = 0;
    frameId = window.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  function applyMotionPreference() {
    reduced = prefersReducedMotion();
    if (reduced) {
      stop();
      pointerX = 0;
      pointerY = 0;
      pointerTargetX = 0;
      pointerTargetY = 0;
      draw(0);
    } else if (!document.hidden) {
      start();
    }
  }

  function onPointerMove(event) {
    if (reduced) return;
    const nx = (event.clientX / Math.max(width, 1)) * 2 - 1;
    const ny = (event.clientY / Math.max(height, 1)) * 2 - 1;
    pointerTargetX = -nx * MAX_PARALLAX;
    pointerTargetY = -ny * MAX_PARALLAX;
  }

  function onPointerLeave() {
    pointerTargetX = 0;
    pointerTargetY = 0;
  }

  function onVisibilityChange() {
    if (document.hidden) stop();
    else if (!reduced) start();
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      if (reduced) draw(0);
    }, 160);
  }

  resize();

  if (!reduced) {
    start();
  } else {
    draw(0);
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  let motionQuery = null;
  if (typeof window.matchMedia === 'function') {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', applyMotionPreference);
    }
  }

  return {
    destroy() {
      stop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', applyMotionPreference);
      }
      context.clearRect(0, 0, width, height);
    },
  };
}

/**
 * 入场动画：元素进入视口后加 .is-in，只触发一次。
 * 不支持 IntersectionObserver 时直接显示。
 * @param {ParentNode} root
 */
export function initReveals(root = document) {
  const elements = Array.from(root.querySelectorAll('.reveal'));
  if (elements.length === 0) return;

  const revealAll = () => {
    elements.forEach((element) => element.classList.add('is-in'));
  };

  if (!('IntersectionObserver' in window)) {
    revealAll();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.14 }
  );

  elements.forEach((element) => observer.observe(element));

  // 保险：极端情况下（例如元素在滚动容器里）不把内容永久藏起来
  window.setTimeout(() => {
    revealAll();
    observer.disconnect();
  }, 2600);
}

/**
 * 初始化整站视觉层，可重复调用。
 */
export function initVisuals() {
  if (started) return;
  started = true;

  document.documentElement.classList.add('js');
  document.documentElement.setAttribute('data-visuals-ready', 'true');

  const canvas = document.getElementById('bg-canvas');
  if (canvas) initParticleField(canvas);

  initReveals();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVisuals, { once: true });
  } else {
    initVisuals();
  }
}
