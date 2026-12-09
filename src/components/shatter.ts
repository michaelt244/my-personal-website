/**
 * Breaks an element into tumbling 3D cubes of mixed size that fall down the page and fade,
 * and builds it back up again from those cubes. The cubes are drawn by the graphics card
 * in one batch (WebGL 2) on a canvas laid on the page, so thousands of them cost the main
 * thread almost nothing and scrolling stays smooth. This module is only loaded on demand.
 *
 * Close: `sampleColors` reads the element (ideally ahead of time, on hover), the caller
 * starts swinging it and meanwhile `prepareDebris` builds the cubes and the canvas; when the
 * swing ends, `start` takes over from the element's final pose.
 * Reopen: `assemble` flies the cubes back into place, then the caller shows the element.
 */

/** Most blocks one shatter draws; block size grows so big elements stay smooth. */
export const MAX_BLOCKS = 1500;
const MIN_BLOCK = 7;

/** Block size and grid for an element of this size, capped at `budget` blocks. */
export function blockGrid(width: number, height: number, budget = MAX_BLOCKS) {
  const size = Math.max(MIN_BLOCK, Math.ceil(Math.sqrt((width * height) / budget)));
  return { size, cols: Math.max(1, Math.round(width / size)), rows: Math.max(1, Math.round(height / size)) };
}

type Region = { left: number; top: number; right: number; bottom: number; color: string; chance: number };

const isPainted = (color: string) => color !== "transparent" && !/rgba\(.*,\s*0\)$/.test(color);

/**
 * One colour per block, read from the element: its background, then any child with a
 * background, then images (one pixel per block), then lines of text.
 */
export function sampleColors(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  // Where the element sits on the page, so a scroll during the swing can't move the debris.
  const pageLeft = rect.left + window.scrollX;
  const pageTop = rect.top + window.scrollY;
  // Fewer, larger blocks on devices with few cores.
  const budget = (navigator.hardwareConcurrency || 8) <= 4 ? MAX_BLOCKS / 2 : MAX_BLOCKS;
  const { size, cols, rows } = blockGrid(rect.width, rect.height, budget);
  const cellW = rect.width / cols;
  const cellH = rect.height / rows;
  const colors = new Array<string>(cols * rows).fill(getComputedStyle(el).backgroundColor);

  const regions: Region[] = [];
  for (const child of el.querySelectorAll<HTMLElement>("*")) {
    const bg = getComputedStyle(child).backgroundColor;
    if (!isPainted(bg)) continue;
    const r = child.getBoundingClientRect();
    regions.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, color: bg, chance: 1 });
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || !node.parentElement) continue;
    const color = getComputedStyle(node.parentElement).color;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      // Text is thin ink on a dark ground, so only some of its blocks take its colour.
      regions.push({ left: r.left, top: r.top + r.height * 0.2, right: r.right, bottom: r.bottom - r.height * 0.2, color, chance: 0.32 });
    }
  }

  const paint = (region: Region) => {
    const c0 = Math.max(0, Math.floor((region.left - rect.left) / cellW));
    const c1 = Math.min(cols - 1, Math.floor((region.right - rect.left - 0.01) / cellW));
    const r0 = Math.max(0, Math.floor((region.top - rect.top) / cellH));
    const r1 = Math.min(rows - 1, Math.floor((region.bottom - rect.top - 0.01) / cellH));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) if (region.chance >= 1 || Math.random() < region.chance) colors[r * cols + c] = region.color;
    }
  };
  regions.filter((r) => r.chance >= 1).forEach(paint);

  for (const img of el.querySelectorAll("img")) {
    const r = img.getBoundingClientRect();
    const c0 = Math.max(0, Math.round((r.left - rect.left) / cellW));
    const r0 = Math.max(0, Math.round((r.top - rect.top) / cellH));
    const w = Math.min(cols - c0, Math.max(1, Math.round(r.width / cellW)));
    const h = Math.min(rows - r0, Math.max(1, Math.round(r.height / cellH)));
    if (w <= 0 || h <= 0 || !img.complete) continue;
    try {
      const ctx = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d");
      if (!ctx) continue;
      ctx.drawImage(img, 0, 0, w, h);
      const px = ctx.getImageData(0, 0, w, h).data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          colors[(r0 + y) * cols + c0 + x] = `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`;
        }
      }
    } catch {
      // A cross-origin image can't be read; its blocks keep the colours behind it.
    }
  }

  regions.filter((r) => r.chance < 1).forEach(paint);
  return { rect, pageLeft, pageTop, size, cols, rows, colors };
}

export type Sample = ReturnType<typeof sampleColors>;
type RGB = [number, number, number];

/** A computed colour string as 0–1 channels. */
const parseColor = (color: string): RGB => {
  const m = color.match(/[\d.]+/g)?.map(Number);
  return m && m.length >= 3 ? [m[0] / 255, m[1] / 255, m[2] / 255] : [14 / 255, 23 / 255, 41 / 255];
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** A cube in 3D: page position, depth toward the viewer, half its edge, and its tumble. */
type Piece = { x: number; y: number; z: number; h: number; rx: number; ry: number; rz: number; rgb: RGB };

/**
 * Splits the grid into pieces of mixed size: mostly one cell, a few 2×2 chunks, and some
 * cells broken into four chips, each a little smaller than its cell so the window looks
 * cracked. Positions are local to the element.
 */
function cut({ cols, rows, colors, rect }: Sample) {
  const cw = rect.width / cols;
  const ch = rect.height / rows;
  const cell = Math.min(cw, ch);
  const taken = new Uint8Array(cols * rows);
  const parts: { lx: number; ly: number; edge: number; color: string; big: boolean }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (taken[i]) continue;
      taken[i] = 1;
      const free2 = c + 1 < cols && r + 1 < rows && !taken[i + 1] && !taken[i + cols] && !taken[i + cols + 1];
      const roll = Math.random();
      if (free2 && roll < 0.05) {
        taken[i + 1] = taken[i + cols] = taken[i + cols + 1] = 1;
        parts.push({ lx: (c + 1) * cw, ly: (r + 1) * ch, edge: cell * 1.7 * rand(0.9, 1), color: colors[i], big: true });
      } else if (roll > 0.78) {
        for (const [dx, dy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
          parts.push({ lx: (c + dx) * cw, ly: (r + dy) * ch, edge: (cell / 2) * rand(0.75, 0.95), color: colors[i], big: false });
        }
      } else {
        parts.push({ lx: (c + 0.5) * cw, ly: (r + 0.5) * ch, edge: cell * rand(0.84, 0.97), color: colors[i], big: false });
      }
    }
  }
  return parts;
}

/* Drawing: one instanced draw call for every cube. */

/** Floats per cube sent to the graphics card: x, y, z, half edge, 3 angles, r, g, b, alpha, padding. */
const FLOATS = 12;

// The lighting, perspective and dark theme lift mirror the page's isometric drawings:
// light from the top left, slightly in front; a face looking straight at the viewer shows
// the sampled colour exactly, so the first frame matches the window.
const VERTEX = `#version 300 es
layout(location = 0) in vec3 aCorner;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 iPlace;
layout(location = 3) in vec3 iTurn;
layout(location = 4) in vec4 iColor;
uniform vec2 uSize;
uniform vec2 uEye;
uniform float uLift;
out vec4 vColor;
const float LENS = 1400.0;
const vec3 LIGHT = normalize(vec3(-0.35, -0.6, 0.72));
const vec3 LIFT_TO = vec3(124.0, 144.0, 180.0) / 255.0;
void main() {
  vec3 c = cos(iTurn);
  vec3 s = sin(iTurn);
  mat3 turn = mat3(
    c.z * c.y, s.z * c.y, -s.y,
    c.z * s.y * s.x - s.z * c.x, s.z * s.y * s.x + c.z * c.x, c.y * s.x,
    c.z * s.y * c.x + s.z * s.x, s.z * s.y * c.x - c.z * s.x, c.y * c.x);
  vec3 world = iPlace.xyz + turn * (aCorner * iPlace.w);
  float scale = LENS / (LENS - world.z);
  vec2 screen = uEye + (world.xy - uEye) * scale;
  gl_Position = vec4(screen.x / uSize.x * 2.0 - 1.0, 1.0 - screen.y / uSize.y * 2.0, -world.z / 4000.0, 1.0);
  float facing = 0.35 + 0.65 * LIGHT.z;
  float k = (0.35 + 0.65 * max(0.0, dot(turn * aNormal, LIGHT))) / facing;
  vec3 base = iColor.rgb;
  float lum = (base.r + base.g + base.b) / 3.0;
  base = mix(base, LIFT_TO, uLift * max(0.0, 1.0 - lum / 0.353));
  vec3 shaded = k >= 1.0 ? base + (1.0 - base) * min(0.5, k - 1.0) : base * k;
  vColor = vec4(shaded * iColor.a, iColor.a);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vColor;
}`;

/** A unit cube as 12 triangles, each corner with its face's normal. */
function cubeMesh() {
  const out: number[] = [];
  const faces: [RGB, RGB, RGB][] = [
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  ];
  for (const [n, u, v] of faces) {
    for (const sign of [1, -1]) {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        for (let i = 0; i < 3; i++) out.push(n[i] * sign + u[i] * a + v[i] * b);
        for (let i = 0; i < 3; i++) out.push(n[i] * sign);
      }
    }
  }
  return new Float32Array(out);
}

/**
 * What part of the page the canvas covers right now, where the viewer's eye is on it, and
 * how much dark pieces are lifted so they still show on the dark theme's background.
 */
type View = { top: number; height: number; eyeX: number; eyeY: number; lift: number };

/** In the dark theme the windows match the page, so their dark pieces are lightened this much. */
const DARK_LIFT = 0.4;

type Renderer = {
  /** Puts the canvas on the page, sized to the window. */
  attach(): void;
  /** Fades it out over `ms`, then takes it off the page; the graphics context is kept for next time. */
  detach(ms?: number): Promise<void>;
  /** Moves the canvas to the current scroll position; call once a frame before drawing. */
  sync(): View;
  draw(data: Float32Array, count: number, view: View): void;
};

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/**
 * A canvas laid on the page itself (not fixed to the screen), covering the screen plus a
 * margin above and below. The browser scrolls it together with the page, so pieces never
 * lag behind a scroll; `sync` moves it along once a frame.
 */
function createRenderer(): Renderer | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", left: "0", top: "0", pointerEvents: "none", zIndex: "60", willChange: "transform" });
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cubeMesh(), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const instances = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, instances);
  for (const [location, size, offset] of [[2, 4, 0], [3, 3, 16], [4, 4, 28]]) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, FLOATS * 4, offset);
    gl.vertexAttribDivisor(location, 1);
  }
  gl.useProgram(program);
  const uSize = gl.getUniformLocation(program, "uSize");
  const uEye = gl.getUniformLocation(program, "uEye");
  const uLift = gl.getUniformLocation(program, "uLift");
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  // Drivers finish building a program on its first draw: do one now, invisibly, so the
  // first real frame doesn't pay for it.
  canvas.width = canvas.height = 1;
  gl.viewport(0, 0, 1, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, instances);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(FLOATS), gl.DYNAMIC_DRAW);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 1);
  gl.finish();

  const view: View = { top: 0, height: 0, eyeX: 0, eyeY: 0, lift: 0 };
  let width = 0;
  let margin = 0;
  let innerHeight = 0;
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    innerHeight = window.innerHeight;
    margin = Math.round(innerHeight * 0.5);
    width = document.documentElement.clientWidth;
    view.height = Math.min(innerHeight + margin * 2, document.documentElement.scrollHeight);
    view.eyeX = width / 2;
    Object.assign(canvas.style, { width: `${width}px`, height: `${view.height}px`, opacity: "" });
    const w = Math.round(width * dpr);
    const h = Math.round(view.height * dpr);
    // Setting a canvas's size throws its buffer away even when unchanged: only on a real change.
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  return {
    attach() {
      fit();
      document.body.appendChild(canvas);
    },
    async detach(ms = 0) {
      if (ms > 0) await canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" }).finished;
      canvas.getAnimations().forEach((a) => a.cancel());
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      canvas.remove();
    },
    sync() {
      // Sized again if the window changes size mid animation.
      if (document.documentElement.clientWidth !== width || window.innerHeight !== innerHeight) fit();
      // Kept inside the page, so the canvas never makes the page taller.
      const maxTop = Math.max(0, document.documentElement.scrollHeight - view.height);
      view.top = Math.min(maxTop, Math.max(0, window.scrollY - margin));
      view.eyeY = window.scrollY - view.top + innerHeight / 2;
      view.lift = document.documentElement.classList.contains("dark") ? DARK_LIFT : 0;
      canvas.style.transform = `translateY(${view.top}px)`;
      return view;
    },
    draw(data, count, { height, eyeX, eyeY, lift }) {
      gl.uniform2f(uSize, width, height);
      gl.uniform2f(uEye, eyeX, eyeY);
      gl.uniform1f(uLift, lift);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (count === 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, instances);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * FLOATS), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
    },
  };
}

// Graphics contexts are slow to create, so finished canvases are kept and reused.
const spare: Renderer[] = [];
let unsupported = false;

/** Creates a renderer ahead of time (call when the page is idle), so a click doesn't wait for one. */
export function warmUp() {
  if (unsupported || spare.length > 0) return;
  const renderer = createRenderer();
  if (renderer) spare.push(renderer);
  else unsupported = true;
}

/** A renderer on the page, or null where WebGL 2 isn't available (the window then just goes). */
function acquire() {
  if (unsupported) return null;
  const renderer = spare.pop() ?? createRenderer();
  if (!renderer) {
    unsupported = true;
    return null;
  }
  renderer.attach();
  return renderer;
}

async function release(renderer: Renderer, fade = 0) {
  await renderer.detach(fade);
  spare.push(renderer);
}

/** A growable buffer of cubes for one frame. */
function cubes() {
  let data = new Float32Array(1024 * FLOATS);
  let count = 0;
  return {
    reset(capacity: number) {
      if (capacity * FLOATS > data.length) data = new Float32Array(Math.ceil(capacity * 1.25) * FLOATS);
      count = 0;
    },
    add(p: Piece, top: number, alpha: number, shrink = 1) {
      const o = count++ * FLOATS;
      data[o] = p.x;
      data[o + 1] = p.y - top;
      data[o + 2] = p.z;
      data[o + 3] = p.h * shrink;
      data[o + 4] = p.rx;
      data[o + 5] = p.ry;
      data[o + 6] = p.rz;
      data[o + 7] = p.rgb[0];
      data[o + 8] = p.rgb[1];
      data[o + 9] = p.rgb[2];
      data[o + 10] = alpha;
    },
    draw(renderer: Renderer, view: View) {
      renderer.draw(data, count, view);
    },
  };
}

/* Closing: the window breaks and the cubes fall down the page. */

const GRAVITY = 2600;
const BOUNCE = 0.42;
/** Perspective distance, as in the shader: how strongly depth changes a piece's size. */
const LENS = 1400;
/** How long a piece takes to fade and shrink away. */
const FADE = 0.6;
/** Nothing lingers past this, wherever it is. */
const MAX_LIFE = 7;
/**
 * Pieces vanish top rows first: a line sweeps down the page from the window's top edge,
 * starting this many seconds after the break, at this speed (px/s), fading what it passes.
 */
const SWEEP_START = 1.5;
const SWEEP_SPEED = 850;

type Flying = Piece & {
  vx: number;
  vy: number;
  vz: number;
  wx: number;
  wy: number;
  wz: number;
  /** When this piece starts to fade (seconds), set as the sweep passes it. */
  fadeAt: number;
  /** How far behind the sweep line this piece goes, so the line has a soft edge. */
  lag: number;
  resting: boolean;
  big: boolean;
};
type Speck = Piece & { vx: number; vy: number; life: number };

export type Debris = {
  /** Starts the fall. Resolves when every piece has faded and the canvas is put away. */
  start(): Promise<void>;
  /**
   * The page below `fromY` (page px) moved `shift` px at once and is now gliding `jump` px
   * more over `ms`; pieces over it move with it, so debris and page never slide apart.
   */
  slide(fromY: number, shift: number, jump: number, ms: number): void;
};

/**
 * Builds the cubes for an element whose final pose is `angle` degrees of rotation about its
 * top left corner, then `drop` px straight down. Call it while the element is still
 * swinging, so this work is done before the break. Null where WebGL 2 isn't available.
 */
export function prepareDebris(sample: Sample, { angle, drop, fallSpeed }: { angle: number; drop: number; fallSpeed: number }): Debris | null {
  const renderer = acquire();
  if (!renderer) return null;
  const { rect, pageLeft, pageTop } = sample;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const midX = rect.width / 2;
  const midY = rect.height / 2;
  const pieces: Flying[] = [];
  const specks: Speck[] = [];

  for (const part of cut(sample)) {
    // Blast outward from the middle, with a kick upward so the pieces pop before falling.
    const dx = part.lx - midX;
    const dy = part.ly - midY;
    const dist = Math.hypot(dx, dy) || 1;
    // Small pieces fly faster and spin harder than big chunks, like real debris.
    const light = 14 / Math.max(6, part.edge);
    const speed = rand(120, 520) * Math.min(1.6, 0.7 + light * 0.5);
    const spin = rand(2, 9) * Math.min(1.8, 0.6 + light * 0.6);
    const x = pageLeft + part.lx * cos - part.ly * sin;
    const y = pageTop + part.lx * sin + part.ly * cos + drop;
    const rgb = parseColor(part.color);
    pieces.push({
      x,
      y,
      z: 0,
      vx: (dx / dist) * speed + rand(-80, 80),
      vy: (dy / dist) * speed * 0.6 - rand(260, 880) + fallSpeed * 0.4,
      vz: rand(-260, 520),
      h: part.edge / 2,
      rx: 0,
      ry: 0,
      rz: rad,
      wx: rand(-spin, spin),
      wy: rand(-spin, spin),
      wz: rand(-spin, spin) * 0.6,
      rgb,
      fadeAt: MAX_LIFE - FADE,
      lag: rand(0, 70),
      resting: false,
      big: part.big,
    });
    if (Math.random() < 0.1) {
      // Dust: tiny flat chips that fly faster and fade sooner.
      specks.push({
        x,
        y,
        z: 0,
        h: rand(0.8, 1.5),
        rx: 0,
        ry: 0,
        rz: 0,
        rgb,
        vx: (dx / dist) * rand(400, 1100) + rand(-200, 200),
        vy: (dy / dist) * rand(200, 700) - rand(300, 900),
        life: rand(0.45, 1.1),
      });
    }
  }

  const frameCubes = cubes();
  const slides: { fromY: number; jump: number; ms: number; start: number; done: number }[] = [];
  let elapsed = 0;
  const moveBelow = (fromY: number, by: number) => {
    for (const p of pieces) if (p.y > fromY) p.y += by;
    for (const s of specks) if (s.y > fromY) s.y += by;
  };

  return {
    slide(fromY, shift, jump, ms) {
      moveBelow(fromY, shift);
      slides.push({ fromY: fromY + shift, jump, ms: ms / 1000, start: elapsed, done: 0 });
    },
    start() {
      return new Promise((resolve) => {
        let last = performance.now();
        let sweep = pageTop;
        const frame = (now: number) => {
          const dt = Math.min(0.033, (now - last) / 1000);
          last = now;
          elapsed += dt;
          const view = renderer.sync();
          const pageBottom = document.documentElement.scrollHeight;
          for (const s of slides) {
            const progress = easeOut(Math.min(1, (elapsed - s.start) / s.ms));
            const by = s.jump * (progress - s.done);
            if (by === 0) continue;
            moveBelow(s.fromY, by);
            s.fromY += by;
            s.done = progress;
          }
          if (elapsed > SWEEP_START) sweep += SWEEP_SPEED * dt;
          const shownTop = view.top - 80;
          const shownBottom = view.top + view.height + 80;
          frameCubes.reset(pieces.length + specks.length);

          const born: Flying[] = [];
          let alive = 0;
          for (const p of pieces) {
            if (elapsed >= p.fadeAt + FADE) continue;
            alive++;
            if (p.fadeAt > elapsed && p.y + p.lag < sweep) p.fadeAt = elapsed;
            p.rx += p.wx * dt;
            p.ry += p.wy * dt;
            p.rz += p.wz * dt;
            if (p.resting) {
              // Settle gradually rather than freezing in place.
              const drag = Math.exp(-6 * dt);
              p.x += p.vx * dt;
              p.vx *= drag;
              p.wx *= drag;
              p.wy *= drag;
              p.wz *= drag;
            } else {
              // No side walls: pieces that fly past the edge of the screen just leave it.
              p.vy += GRAVITY * dt;
              p.vz *= 1 - 1.2 * dt;
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              // Depth sells the burst, then eases back to the page so falling pieces track a scroll.
              p.z = Math.max(-500, Math.min(LENS * 0.55, p.z + p.vz * dt)) * Math.exp(-1.4 * dt);
              const floor = pageBottom - p.h;
              if (p.y > floor) {
                const impact = p.vy;
                p.y = floor;
                p.vy = -p.vy * BOUNCE;
                p.vx *= 0.72;
                p.wx = p.wx * 0.6 + rand(-3, 3);
                p.wy = p.wy * 0.6 + rand(-3, 3);
                if (p.big && impact > 700) {
                  // A big chunk that lands hard breaks into four.
                  p.fadeAt = -FADE;
                  for (let i = 0; i < 4; i++) {
                    born.push({ ...p, h: p.h * rand(0.42, 0.52), vx: p.vx + rand(-260, 260), vy: -impact * rand(0.25, 0.5), wx: rand(-8, 8), wy: rand(-8, 8), wz: rand(-6, 6), big: false });
                  }
                  continue;
                }
                if (Math.abs(p.vy) < 90) p.resting = true;
              }
            }
            // Only pieces over the canvas are sent to be drawn; the rest keep falling unseen.
            if (p.y < shownTop || p.y > shownBottom) continue;
            const t = smooth(Math.min(1, Math.max(0, (elapsed - p.fadeAt) / FADE)));
            frameCubes.add(p, view.top, 1 - t, 1 - 0.55 * t);
          }
          pieces.push(...born);

          let dust = 0;
          for (const s of specks) {
            if (s.life <= elapsed) continue;
            dust++;
            s.vy += GRAVITY * 0.7 * dt;
            s.vx *= 1 - 1.5 * dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            if (s.y >= shownTop && s.y <= shownBottom) frameCubes.add(s, view.top, smooth(Math.min(1, (s.life - elapsed) / 0.35)));
          }

          frameCubes.draw(renderer, view);
          if (alive > 0 || born.length > 0 || dust > 0) requestAnimationFrame(frame);
          else {
            void release(renderer).then(resolve);
          }
        };
        requestAnimationFrame(frame);
      });
    },
  };
}

/* Reopening: the cubes fly back and become the window again. */

type Returning = Piece & { x0: number; y0: number; z0: number; tx: number; ty: number; r0: RGB; arc: number; delay: number; dur: number };

/**
 * The reverse of the break: cubes rise from the bottom of the screen, tumbling, and land
 * flat in their places, bottom rows first. Resolves on the last frame with the finished
 * window still drawn; once the real element is showing under it, call the returned
 * function to fade the cubes out over `ms`.
 */
export function assemble(sample: Sample): Promise<(ms?: number) => Promise<void>> {
  const renderer = acquire();
  if (!renderer) return Promise.resolve(async () => {});
  const { rect, pageLeft, pageTop } = sample;
  const width = document.documentElement.clientWidth;
  // The bottom of the screen when the rebuild starts, in page coordinates.
  const screenBottom = window.scrollY + window.innerHeight;
  const turn = () => rand(Math.PI, Math.PI * 3) * (Math.random() < 0.5 ? -1 : 1);
  const pieces: Returning[] = cut(sample).map((part) => {
    const h = part.edge / 2;
    const tx = pageLeft + part.lx;
    const z0 = rand(-300, 420);
    return {
      x: 0,
      y: 0,
      z: z0,
      h,
      rx: 0,
      ry: 0,
      rz: 0,
      rgb: parseColor(part.color),
      x0: Math.max(h, Math.min(width - h, tx + rand(-320, 320))),
      y0: screenBottom - h + rand(-30, 160),
      z0,
      tx,
      ty: pageTop + part.ly,
      r0: [turn(), turn(), turn()],
      arc: rand(40, 220),
      // The bottom of the window fills in first, so it builds up like a wall.
      delay: (1 - part.ly / rect.height) * 0.38 + rand(0, 0.16),
      dur: rand(0.5, 0.75),
    };
  });
  const end = Math.max(...pieces.map((p) => p.delay + p.dur));
  const frameCubes = cubes();

  return new Promise((resolve) => {
    // Timed from the first frame drawn, so a slow first frame can't make the cubes skip ahead.
    let t0 = -1;
    const frame = (now: number) => {
      if (t0 < 0) t0 = now;
      const elapsed = (now - t0) / 1000;
      const view = renderer.sync();
      // In the dark theme the lift fades out as pieces land, so the last frame matches the window.
      view.lift *= 1 - Math.min(1, elapsed / end);
      const appear = Math.min(1, elapsed / 0.15);
      frameCubes.reset(pieces.length);
      for (const p of pieces) {
        const t = Math.min(1, Math.max(0, (elapsed - p.delay) / p.dur));
        const e = easeOut(t);
        p.x = p.x0 + (p.tx - p.x0) * e;
        p.y = p.y0 + (p.ty - p.y0) * e - Math.sin(Math.PI * t) * p.arc;
        p.z = p.z0 * (1 - e);
        p.rx = p.r0[0] * (1 - e);
        p.ry = p.r0[1] * (1 - e);
        p.rz = p.r0[2] * (1 - e);
        frameCubes.add(p, view.top, appear);
      }
      frameCubes.draw(renderer, view);
      if (elapsed < end) requestAnimationFrame(frame);
      else resolve((ms = 0) => release(renderer, ms));
    };
    requestAnimationFrame(frame);
  });
}
