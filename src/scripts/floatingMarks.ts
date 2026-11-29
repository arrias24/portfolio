export interface FloatingMarksOptions {
  /** Maximum distance (px) from cursor for soft local buoyancy repulsion. */
  repulsionRadius?: number;
  /** Maximum push strength (px) when cursor is directly over a mark. */
  repulsionForce?: number;
  /** Linear interpolation factor per frame (0–1). */
  ease?: number;
}

/**
 * Adds smooth, lerped mouse-parallax and soft local buoyancy repulsion
 * to floating background SVG marks inside a container, while pausing
 * offscreen CSS animations via IntersectionObserver and caching geometry
 * to avoid layout thrashing on pointermove.
 */
export function initFloatingMarks(
  container: HTMLElement | null,
  markSelector: string,
  options: FloatingMarksOptions = {}
): void {
  if (!container) return;

  // Pause infinite floating animations whenever the section is outside the viewport
  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          container.classList.toggle('is-offscreen', !entry.isIntersecting);
        });
      },
      { rootMargin: '120px 0px' }
    );
    visibilityObserver.observe(container);
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!hasFinePointer || prefersReducedMotion) return;

  const marks = Array.from(container.querySelectorAll<SVGElement>(markSelector));
  if (marks.length === 0) return;

  const radius = options.repulsionRadius ?? 260;
  const maxForce = options.repulsionForce ?? 34;
  const ease = options.ease ?? 0.085;

  const states = marks.map((el) => ({
    el,
    depth: Number(el.dataset.depth || 20),
    centerX: 0,
    centerY: 0,
    tx: 0,
    ty: 0,
    cx: 0,
    cy: 0,
  }));

  let containerRect: DOMRect | null = null;
  let geometryDirty = true;
  let rafId = 0;

  const measureGeometry = () => {
    containerRect = container.getBoundingClientRect();
    for (const s of states) {
      const rect = s.el.getBoundingClientRect();
      s.centerX = rect.left + rect.width / 2 - s.cx;
      s.centerY = rect.top + rect.height / 2 - s.cy;
    }
    geometryDirty = false;
  };

  const markDirty = () => {
    geometryDirty = true;
  };

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(markDirty);
    ro.observe(container);
  }
  window.addEventListener('resize', markDirty, { passive: true });
  window.addEventListener('scroll', markDirty, { passive: true });

  const tick = () => {
    let needsMore = false;

    for (const s of states) {
      s.cx += (s.tx - s.cx) * ease;
      s.cy += (s.ty - s.cy) * ease;

      if (Math.abs(s.tx - s.cx) > 0.05 || Math.abs(s.ty - s.cy) > 0.05) {
        needsMore = true;
      } else {
        s.cx = s.tx;
        s.cy = s.ty;
      }

      s.el.style.setProperty('--px', `${s.cx.toFixed(2)}px`);
      s.el.style.setProperty('--py', `${s.cy.toFixed(2)}px`);
    }

    if (needsMore) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  const ensureLoop = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  container.addEventListener('pointerenter', measureGeometry);

  container.addEventListener('pointermove', (event) => {
    if (geometryDirty || !containerRect) {
      measureGeometry();
    }
    if (!containerRect || containerRect.width === 0 || containerRect.height === 0) return;

    const nx = ((event.clientX - containerRect.left) / containerRect.width) * 2 - 1;
    const ny = ((event.clientY - containerRect.top) / containerRect.height) * 2 - 1;

    for (const s of states) {
      let targetX = nx * s.depth;
      let targetY = ny * s.depth;

      const dx = s.centerX + s.cx - event.clientX;
      const dy = s.centerY + s.cy - event.clientY;
      const dist = Math.hypot(dx, dy);

      if (dist > 1 && dist < radius) {
        const force = (1 - dist / radius) ** 2 * maxForce;
        targetX += (dx / dist) * force;
        targetY += (dy / dist) * force;
      }

      s.tx = targetX;
      s.ty = targetY;
    }

    ensureLoop();
  });

  container.addEventListener('pointerleave', () => {
    for (const s of states) {
      s.tx = 0;
      s.ty = 0;
    }
    ensureLoop();
  });
}
