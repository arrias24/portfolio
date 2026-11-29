export interface WordmarkLensOptions {
  /** Minimum lens radius in px. */
  minRadius?: number;
  /** Maximum lens radius in px. */
  maxRadius?: number;
  /** Viewport width ratio used to compute responsive lens radius. */
  viewportRatio?: number;
}

/**
 * Adds a cursor-tracking inverted magnifying glass with velocity-modulated
 * SVG optical distortion on a wordmark wrapper and its clipped lens overlay.
 */
export function initWordmarkLens(
  wrapEl: HTMLElement | null,
  lensEl: HTMLElement | null,
  displaceEl: Element | null,
  options: WordmarkLensOptions = {}
): void {
  if (!wrapEl || !lensEl) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!hasFinePointer || prefersReducedMotion) return;

  const minRadius = options.minRadius ?? 64;
  const maxRadius = options.maxRadius ?? 96;
  const viewportRatio = options.viewportRatio ?? 0.068;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let targetR = 0;
  let currentR = 0;
  let targetScale = 5.5;
  let currentScale = 5.5;
  let lastClientX = 0;
  let lastClientY = 0;
  let cachedRect: DOMRect | null = null;
  let rectDirty = true;
  let rafId = 0;

  const markDirty = () => {
    rectDirty = true;
  };

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(markDirty);
    ro.observe(lensEl);
  }
  window.addEventListener('resize', markDirty, { passive: true });
  window.addEventListener('scroll', markDirty, { passive: true });

  const getLensRect = () => {
    if (rectDirty || !cachedRect) {
      cachedRect = lensEl.getBoundingClientRect();
      rectDirty = false;
    }
    return cachedRect;
  };

  const getLensRadius = () =>
    Math.max(minRadius, Math.min(maxRadius, window.innerWidth * viewportRatio));

  const tick = () => {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    currentR += (targetR - currentR) * 0.16;
    currentScale += (targetScale - currentScale) * 0.12;
    targetScale += (5.5 - targetScale) * 0.12;

    lensEl.style.setProperty('--lx', `${currentX.toFixed(2)}px`);
    lensEl.style.setProperty('--ly', `${currentY.toFixed(2)}px`);
    lensEl.style.setProperty('--lr', `${Math.max(0, currentR).toFixed(2)}px`);

    if (displaceEl) {
      displaceEl.setAttribute('scale', currentScale.toFixed(2));
    }

    const moving =
      Math.abs(targetX - currentX) > 0.1 ||
      Math.abs(targetY - currentY) > 0.1 ||
      Math.abs(targetR - currentR) > 0.15 ||
      Math.abs(targetScale - currentScale) > 0.1;

    if (moving) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      currentR = targetR;
      lensEl.style.setProperty('--lr', `${Math.max(0, currentR).toFixed(2)}px`);
      rafId = 0;
    }
  };

  const startLoop = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  wrapEl.addEventListener('pointerenter', (event) => {
    rectDirty = true;
    const rect = getLensRect();
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;
    if (currentR < 1) {
      currentX = targetX;
      currentY = targetY;
    }
    lastClientX = event.clientX;
    lastClientY = event.clientY;
    targetR = getLensRadius();
    targetScale = 9;
    wrapEl.classList.add('is-lens-active');
    startLoop();
  });

  wrapEl.addEventListener('pointermove', (event) => {
    const rect = getLensRect();
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;

    const speed = Math.hypot(event.clientX - lastClientX, event.clientY - lastClientY);
    lastClientX = event.clientX;
    lastClientY = event.clientY;
    targetScale = Math.min(16, 5.5 + speed * 0.35);

    startLoop();
  });

  wrapEl.addEventListener('pointerleave', () => {
    targetR = 0;
    targetScale = 5.5;
    wrapEl.classList.remove('is-lens-active');
    startLoop();
  });
}
