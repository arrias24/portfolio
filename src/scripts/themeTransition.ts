export type Theme = 'light' | 'dark';

export interface ThemeTransitionOptions {
  /** Target theme to apply. */
  nextTheme: Theme;
  /** Origin X coordinate in viewport pixels. */
  originX: number;
  /** Origin Y coordinate in viewport pixels. */
  originY: number;
  /** Callback that mutates the DOM to apply the new theme. */
  applyTheme: (theme: Theme) => void;
  /** Duration of the ink-wash reveal in milliseconds. */
  duration?: number;
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_ID = 'theme-ink-svg';
const MASK_ID = 'theme-ink-mask';
const FILTER_ID = 'theme-ink-filter';
const GRADIENT_ID = 'theme-ink-grad';

interface InkSvgRefs {
  svg: SVGSVGElement;
  mask: SVGMaskElement;
  maskBg: SVGRectElement;
  filter: SVGFilterElement;
  turbMacro: SVGFETurbulenceElement;
  dispMacro: SVGFEDisplacementMapElement;
  turbDetail: SVGFETurbulenceElement;
  dispDetail: SVGFEDisplacementMapElement;
  circle: SVGCircleElement;
}

let svgRefs: InkSvgRefs | null = null;
let activeRafId = 0;
let activeTransition: ViewTransitionLike | null = null;
let transitionSeq = 0;

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {}
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  return el;
}

function ensureInkSvg(): InkSvgRefs {
  if (svgRefs && document.body.contains(svgRefs.svg)) {
    return svgRefs;
  }

  document.getElementById(SVG_ID)?.remove();

  const svg = createSvgElement('svg', {
    id: SVG_ID,
    class: 'theme-ink-svg',
    'aria-hidden': 'true',
    focusable: 'false',
  });

  const defs = createSvgElement('defs');

  // Soft radial gradient so domain-warped turbulence carves organic ink tendrils & islands
  const grad = createSvgElement('radialGradient', {
    id: GRADIENT_ID,
    cx: '50%',
    cy: '50%',
    r: '50%',
  });
  grad.append(
    createSvgElement('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '1' }),
    createSvgElement('stop', { offset: '42%', 'stop-color': '#ffffff', 'stop-opacity': '1' }),
    createSvgElement('stop', { offset: '74%', 'stop-color': '#ffffff', 'stop-opacity': '0.52' }),
    createSvgElement('stop', { offset: '100%', 'stop-color': '#ffffff', 'stop-opacity': '0' })
  );

  // Two-pass domain-warped turbulence + crisp ink-bleed alpha threshold
  const filter = createSvgElement('filter', {
    id: FILTER_ID,
    filterUnits: 'userSpaceOnUse',
    'color-interpolation-filters': 'sRGB',
  });

  const turbMacro = createSvgElement('feTurbulence', {
    type: 'fractalNoise',
    baseFrequency: '0.0038 0.0044',
    numOctaves: '3',
    seed: '11',
    result: 'macroNoise',
  });

  const dispMacro = createSvgElement('feDisplacementMap', {
    in: 'SourceGraphic',
    in2: 'macroNoise',
    scale: '310',
    xChannelSelector: 'R',
    yChannelSelector: 'G',
    result: 'macroWarp',
  });

  const turbDetail = createSvgElement('feTurbulence', {
    type: 'fractalNoise',
    baseFrequency: '0.013 0.016',
    numOctaves: '4',
    seed: '29',
    result: 'detailNoise',
  });

  const dispDetail = createSvgElement('feDisplacementMap', {
    in: 'macroWarp',
    in2: 'detailNoise',
    scale: '135',
    xChannelSelector: 'G',
    yChannelSelector: 'B',
    result: 'detailWarp',
  });

  const transfer = createSvgElement('feComponentTransfer', {
    in: 'detailWarp',
    result: 'inkCut',
  });
  transfer.append(
    createSvgElement('feFuncA', {
      type: 'linear',
      slope: '22',
      intercept: '-10.5',
    })
  );

  filter.append(turbMacro, dispMacro, turbDetail, dispDetail, transfer);

  const mask = createSvgElement('mask', {
    id: MASK_ID,
    maskUnits: 'userSpaceOnUse',
    maskContentUnits: 'userSpaceOnUse',
  });

  const maskBg = createSvgElement('rect', {
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    fill: '#000000',
  });

  const filterGroup = createSvgElement('g', {
    filter: `url(#${FILTER_ID})`,
  });

  const circle = createSvgElement('circle', {
    cx: '0',
    cy: '0',
    r: '0',
    fill: `url(#${GRADIENT_ID})`,
  });

  filterGroup.append(circle);
  mask.append(maskBg, filterGroup);
  defs.append(grad, filter, mask);
  svg.append(defs);
  document.body.append(svg);

  svgRefs = {
    svg,
    mask,
    maskBg,
    filter,
    turbMacro,
    dispMacro,
    turbDetail,
    dispDetail,
    circle,
  };

  return svgRefs;
}

function easeInkSweep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 0.62 * Math.sin(clamped * Math.PI * 0.5) + 0.38 * clamped;
}

/**
 * Transitions the page theme using the View Transitions API masked by a
 * domain-warped organic ink-bleed SVG filter originating from the trigger point.
 */
export function runInkThemeTransition(options: ThemeTransitionOptions): void {
  const { nextTheme, originX, originY, applyTheme, duration = 1450 } = options;
  const root = document.documentElement;
  const doc = document as DocumentWithViewTransition;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    applyTheme(nextTheme);
    return;
  }

  // Interrupt any running transition cleanly when toggled mid-flight
  if (activeRafId) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = 0;
  }
  if (activeTransition) {
    try {
      activeTransition.skipTransition?.();
    } catch {}
    activeTransition = null;
  }

  const seq = ++transitionSeq;
  const refs = ensureInkSvg();

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const diag = Math.hypot(vw, vh);
  const sizeFactor = Math.max(0.45, Math.min(1.5, diag / 1600));

  const macroFreqX = (0.0038 / sizeFactor).toFixed(5);
  const macroFreqY = (0.0044 / sizeFactor).toFixed(5);
  const detailFreqX = (0.013 / sizeFactor).toFixed(5);
  const detailFreqY = (0.016 / sizeFactor).toFixed(5);

  const macroScalePeak = 310 * sizeFactor;
  const detailScalePeak = 135 * sizeFactor;
  const filterPad = Math.ceil(macroScalePeak + detailScalePeak + 80);

  // Configure mask & filter bounds in CSS viewport pixels so displacement never clips
  refs.mask.setAttribute('x', '0');
  refs.mask.setAttribute('y', '0');
  refs.mask.setAttribute('width', String(vw));
  refs.mask.setAttribute('height', String(vh));
  refs.maskBg.setAttribute('width', String(vw));
  refs.maskBg.setAttribute('height', String(vh));

  refs.filter.setAttribute('x', String(-filterPad));
  refs.filter.setAttribute('y', String(-filterPad));
  refs.filter.setAttribute('width', String(vw + filterPad * 2));
  refs.filter.setAttribute('height', String(vh + filterPad * 2));

  // Fresh organic ink pattern on each toggle
  const seedMacro = Math.floor(Math.random() * 900) + 1;
  const seedDetail = Math.floor(Math.random() * 900) + 1;
  refs.turbMacro.setAttribute('baseFrequency', `${macroFreqX} ${macroFreqY}`);
  refs.turbMacro.setAttribute('seed', String(seedMacro));
  refs.turbDetail.setAttribute('baseFrequency', `${detailFreqX} ${detailFreqY}`);
  refs.turbDetail.setAttribute('seed', String(seedDetail));

  refs.dispMacro.setAttribute('scale', (macroScalePeak * 0.65).toFixed(1));
  refs.dispDetail.setAttribute('scale', (detailScalePeak * 0.65).toFixed(1));

  refs.circle.setAttribute('cx', originX.toFixed(1));
  refs.circle.setAttribute('cy', originY.toFixed(1));
  refs.circle.setAttribute('r', '0');

  const maxCornerDist = Math.hypot(
    Math.max(originX, vw - originX),
    Math.max(originY, vh - originY)
  );
  // Divide by ~0.72 so the 50% alpha threshold of the radial gradient clears the farthest corner
  const targetRadius = (maxCornerDist + 0.55 * (macroScalePeak + detailScalePeak)) / 0.72;

  root.classList.add('is-theme-transitioning');

  const transition = doc.startViewTransition(() => {
    applyTheme(nextTheme);
  });
  activeTransition = transition;

  transition.ready
    .then(() => {
      if (seq !== transitionSeq) return;

      // Keep the View Transition pseudo-elements alive for the full ink animation duration
      root.animate([{ opacity: 1 }, { opacity: 1 }], {
        duration,
        easing: 'linear',
        pseudoElement: '::view-transition-new(root)',
      });

      const startTime = performance.now();

      const step = (now: number) => {
        if (seq !== transitionSeq) return;

        const rawT = Math.min(1, (now - startTime) / duration);
        const eased = easeInkSweep(rawT);
        const radius = targetRadius * eased;

        // Ramp turbulence up quickly for dramatic tendrils, then taper cleanly at the end
        let turbEnvelope = 1;
        if (rawT < 0.14) {
          turbEnvelope = 0.65 + (rawT / 0.14) * 0.35;
        } else if (rawT > 0.78) {
          turbEnvelope = Math.max(0, 1 - (rawT - 0.78) / 0.22);
        }

        refs.circle.setAttribute('r', radius.toFixed(1));
        refs.dispMacro.setAttribute('scale', (macroScalePeak * turbEnvelope).toFixed(1));
        refs.dispDetail.setAttribute('scale', (detailScalePeak * turbEnvelope).toFixed(1));

        if (rawT < 1) {
          activeRafId = window.requestAnimationFrame(step);
        } else {
          activeRafId = 0;
        }
      };

      activeRafId = window.requestAnimationFrame(step);
    })
    .catch(() => {
      // View transition was skipped or aborted
    });

  transition.finished.finally(() => {
    if (seq !== transitionSeq) return;
    if (activeRafId) {
      window.cancelAnimationFrame(activeRafId);
      activeRafId = 0;
    }
    activeTransition = null;
    root.classList.remove('is-theme-transitioning');
  });
}
