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
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const SVG_ID = 'theme-ink-svg';
const MASK_ID = 'theme-ink-mask';
const FILTER_ID = 'theme-ink-filter';
const EDGE_SLOPE = 30;

interface InkSvgRefs {
  svg: SVGSVGElement;
  mask: SVGMaskElement;
  maskRect: SVGRectElement;
  filter: SVGFilterElement;
  feImage: SVGFEImageElement;
  funcR: SVGFEFuncRElement;
  funcG: SVGFEFuncGElement;
  funcB: SVGFEFuncBElement;
}

interface WebGLRenderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  uResolution: WebGLUniformLocation | null;
  uOrigin: WebGLUniformLocation | null;
  uMaxDist: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Domain-warped 5-octave fBm arrival-time heightmap (Inigo Quilez style)
const FRAGMENT_SHADER_SRC = `
precision highp float;

uniform vec2 u_resolution;
uniform vec2 u_origin;
uniform float u_maxDist;
uniform vec2 u_seed;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = ROT * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;

  vec2 delta = (uv - u_origin) * vec2(aspect, 1.0);
  float dist = length(delta) / max(u_maxDist, 0.001);

  vec2 st = uv * vec2(aspect, 1.0) * 2.7 + u_seed;

  vec2 q = vec2(
    fbm(st),
    fbm(st + vec2(5.2, 1.3))
  );

  vec2 r = vec2(
    fbm(st + 3.4 * q + vec2(1.7, 9.2)),
    fbm(st + 3.4 * q + vec2(8.3, 2.8))
  );

  float ink = fbm(st + 2.8 * r);
  float warpWeight = smoothstep(0.0, 0.16, dist) * 0.44;
  float h = clamp(dist * 0.76 + (ink - 0.5) * warpWeight + 0.08, 0.02, 0.98);

  gl_FragColor = vec4(h, h, h, 1.0);
}
`;

let svgRefs: InkSvgRefs | null = null;
let glRenderer: WebGLRenderer | null | undefined;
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

  // Lightweight 2-primitive filter: cached heightmap + 1D LUT threshold (no per-frame noise)
  const filter = createSvgElement('filter', {
    id: FILTER_ID,
    filterUnits: 'userSpaceOnUse',
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    'color-interpolation-filters': 'sRGB',
  });

  const feImage = createSvgElement('feImage', {
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    preserveAspectRatio: 'none',
    result: 'heightmap',
  });

  const transfer = createSvgElement('feComponentTransfer', {
    in: 'heightmap',
    result: 'inkMask',
  });

  const slopeStr = String(-EDGE_SLOPE);
  const funcR = createSvgElement('feFuncR', {
    type: 'linear',
    slope: slopeStr,
    intercept: '-2',
  });
  const funcG = createSvgElement('feFuncG', {
    type: 'linear',
    slope: slopeStr,
    intercept: '-2',
  });
  const funcB = createSvgElement('feFuncB', {
    type: 'linear',
    slope: slopeStr,
    intercept: '-2',
  });

  transfer.append(funcR, funcG, funcB);
  filter.append(feImage, transfer);

  const mask = createSvgElement('mask', {
    id: MASK_ID,
    maskUnits: 'userSpaceOnUse',
    maskContentUnits: 'userSpaceOnUse',
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
  });

  const maskRect = createSvgElement('rect', {
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    fill: '#000000',
    filter: `url(#${FILTER_ID})`,
  });

  mask.append(maskRect);
  defs.append(filter, mask);
  svg.append(defs);
  document.body.append(svg);

  svgRefs = {
    svg,
    mask,
    maskRect,
    filter,
    feImage,
    funcR,
    funcG,
    funcB,
  };

  return svgRefs;
}

function initWebGLRenderer(): WebGLRenderer | null {
  if (glRenderer !== undefined) return glRenderer;

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });

  if (!gl) {
    glRenderer = null;
    return null;
  }

  const compile = (type: number, source: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vert = compile(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const frag = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vert || !frag) {
    glRenderer = null;
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    glRenderer = null;
    return null;
  }

  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    glRenderer = null;
    return null;
  }

  gl.useProgram(program);

  // Fullscreen triangle covering clip space [-1, 1]
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  glRenderer = {
    canvas,
    gl,
    uResolution: gl.getUniformLocation(program, 'u_resolution'),
    uOrigin: gl.getUniformLocation(program, 'u_origin'),
    uMaxDist: gl.getUniformLocation(program, 'u_maxDist'),
    uSeed: gl.getUniformLocation(program, 'u_seed'),
  };

  return glRenderer;
}

function renderHeightmapDataUrl(
  vw: number,
  vh: number,
  originX: number,
  originY: number
): string | null {
  const aspect = vw / Math.max(vh, 1);
  const maxDim = 480;
  const width = aspect >= 1 ? maxDim : Math.max(160, Math.round(maxDim * aspect));
  const height = aspect >= 1 ? Math.max(160, Math.round(maxDim / aspect)) : maxDim;

  const ox = originX / Math.max(vw, 1);
  const oy = originY / Math.max(vh, 1);
  const maxDist = Math.hypot(Math.max(ox, 1 - ox) * aspect, Math.max(oy, 1 - oy));

  const renderer = initWebGLRenderer();
  if (renderer) {
    const { canvas, gl, uResolution, uOrigin, uMaxDist, uSeed } = renderer;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    gl.viewport(0, 0, width, height);
    gl.uniform2f(uResolution, width, height);
    // Flip Y for WebGL bottom-up coordinates
    gl.uniform2f(uOrigin, ox, 1 - oy);
    gl.uniform1f(uMaxDist, maxDist);
    gl.uniform2f(uSeed, Math.random() * 40, Math.random() * 40);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    return canvas.toDataURL('image/png');
  }

  // Lightweight 2D Canvas fallback when WebGL is unavailable
  const fallbackCanvas = document.createElement('canvas');
  const fw = Math.round(width * 0.45);
  const fh = Math.round(height * 0.45);
  fallbackCanvas.width = fw;
  fallbackCanvas.height = fh;
  const ctx = fallbackCanvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(fw, fh);
  const data = img.data;
  const seed = Math.random() * 100;

  for (let y = 0; y < fh; y++) {
    const ny = y / fh;
    for (let x = 0; x < fw; x++) {
      const nx = x / fw;
      const d = Math.hypot((nx - ox) * aspect, ny - oy) / Math.max(maxDist, 0.001);
      const wave =
        Math.sin((nx * 7 + seed) * 1.1 + Math.cos(ny * 6 + seed)) * 0.08 +
        Math.cos((ny * 9 - seed) * 1.3 + Math.sin(nx * 8)) * 0.06;
      const h = Math.max(0.02, Math.min(0.98, d * 0.8 + wave + 0.08));
      const byte = Math.round(h * 255);
      const idx = (y * fw + x) * 4;
      data[idx] = byte;
      data[idx + 1] = byte;
      data[idx + 2] = byte;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return fallbackCanvas.toDataURL('image/png');
}

function preloadDataUrl(dataUrl: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = dataUrl;
    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(() => resolve())
        .catch(() => resolve());
    } else {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    }
  });
}

function easeInkSweep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 0.62 * Math.sin(clamped * Math.PI * 0.5) + 0.38 * clamped;
}

function setThreshold(refs: InkSvgRefs, threshold: number): void {
  const intercept = (EDGE_SLOPE * threshold).toFixed(3);
  refs.funcR.setAttribute('intercept', intercept);
  refs.funcG.setAttribute('intercept', intercept);
  refs.funcB.setAttribute('intercept', intercept);
}

/**
 * Transitions the page theme using the View Transitions API masked by a
 * GPU-baked domain-warped ink heightmap originating from the trigger point.
 */
export function runInkThemeTransition(options: ThemeTransitionOptions): void {
  const { nextTheme, originX, originY, applyTheme, duration = 1350 } = options;
  const root = document.documentElement;
  const doc = document as DocumentWithViewTransition;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startViewTransition =
    typeof doc.startViewTransition === 'function' ? doc.startViewTransition.bind(doc) : null;
  if (prefersReducedMotion || !startViewTransition) {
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
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const heightmapUrl = renderHeightmapDataUrl(vw, vh, originX, originY);

  if (!heightmapUrl) {
    applyTheme(nextTheme);
    return;
  }

  const refs = ensureInkSvg();
  const vwStr = String(vw);
  const vhStr = String(vh);

  refs.mask.setAttribute('width', vwStr);
  refs.mask.setAttribute('height', vhStr);
  refs.maskRect.setAttribute('width', vwStr);
  refs.maskRect.setAttribute('height', vhStr);
  refs.filter.setAttribute('width', vwStr);
  refs.filter.setAttribute('height', vhStr);
  refs.feImage.setAttribute('width', vwStr);
  refs.feImage.setAttribute('height', vhStr);
  refs.feImage.setAttribute('href', heightmapUrl);
  refs.feImage.setAttributeNS(XLINK_NS, 'xlink:href', heightmapUrl);
  setThreshold(refs, -0.05);

  preloadDataUrl(heightmapUrl).then(() => {
    if (seq !== transitionSeq) return;

    root.classList.add('is-theme-transitioning');

    const transition = startViewTransition(() => {
      applyTheme(nextTheme);
    });
    activeTransition = transition;

    transition.ready
      .then(() => {
        if (seq !== transitionSeq) return;

        // Keep the View Transition pseudo-elements alive for the full ink reveal duration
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
          // Sweep threshold from -0.05 (fully hidden) to 1.05 (fully revealed)
          const threshold = -0.05 + eased * 1.1;
          setThreshold(refs, threshold);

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
  });
}
