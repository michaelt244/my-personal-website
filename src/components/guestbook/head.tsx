import type { ReactNode } from "react";
import { type Figure, SKIN_TONES } from "@/lib/guestbook";
import { iso, TILE } from "@/lib/iso";
import { cylinder, DARK, edge, lightness, path, RX, shades, tint } from "./draw";

/**
 * The head, face and hair. The head is a cylinder facing +y; angles go round it from the
 * middle of the face (0°) toward its right side (+90°). From the viewer's corner the
 * visible half runs from -45° to 135°.
 */

export const HEAD_R = 0.27;
export const HEAD_Z: [number, number] = [1.56, 2.02];
const HAIR_R = 0.296;
/**
 * The face is turned this far toward the viewer from the body's front, so both eyes sit well
 * inside the visible half of the head instead of crowding its left edge. Hair follows it.
 */
const FACE_TURN = 20;
const SEEN: [number, number] = [-45, 135];

export function onHead(deg: number, z: number, r = HEAD_R) {
  const a = (deg * Math.PI) / 180;
  return iso([r * Math.sin(a), r * Math.cos(a), z]);
}

const sweep = (from: number, to: number, z: (t: number) => number, n = 8, r = HEAD_R) =>
  Array.from({ length: n + 1 }, (_, i) => onHead(from + ((to - from) * i) / n, z(i / n), r));

/** Piecewise linear through [angle, height] keys. */
function through(keys: [number, number][]) {
  return (deg: number) => {
    if (deg <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [d0, z0] = keys[i - 1];
      const [d1, z1] = keys[i];
      if (deg <= d1) return z0 + ((z1 - z0) * (deg - d0)) / (d1 - d0);
    }
    return keys[keys.length - 1][1];
  };
}

/* Face */

export function faceShapes(f: Figure): ReactNode[] {
  const at = (deg: number, z: number) => onHead(deg + FACE_TURN, z);
  const sw = (from: number, to: number, z: (t: number) => number, n?: number) => sweep(from + FACE_TURN, to + FACE_TURN, z, n);
  const girl = f.body === "girl";
  // On the deepest skin tones dark features disappear, so the eyes get whites and the mouth
  // and brows turn light.
  const skin = SKIN_TONES[f.skin];
  const deep = lightness(skin) < 0.4;
  const mouth = girl ? (deep ? "#f0a9b5" : "#9c4a5a") : deep ? "#f4e4da" : DARK;
  const browColor = deep ? tint(skin, 0.5) : tint(DARK, 0.15);
  const eyeZ = 1.775;
  const eye = (deg: number) => {
    const p = at(deg, eyeZ);
    return (
      <g key={`eye${deg}`}>
        {deep && <ellipse cx={p.x} cy={p.y} rx={2.1} ry={2.4} fill="#f7f3ee" />}
        <ellipse cx={p.x} cy={p.y} rx={1.35} ry={1.75} fill={DARK} />
        <circle cx={p.x - 0.4} cy={p.y - 0.6} r={0.45} fill="#ffffff" />
      </g>
    );
  };
  const lashes = (deg: number) => {
    const out = deg > 0 ? 1 : -1;
    return (
      <path
        key={`lash${deg}`}
        d={path([at(deg + out * 6, eyeZ + 0.03), at(deg + out * 11, eyeZ + 0.055)])}
        stroke={DARK}
        strokeWidth={0.8}
        strokeLinecap="round"
      />
    );
  };
  const brow = (deg: number, lift = 0) => (
    <path
      key={`brow${deg}`}
      d={path(sw(deg - 7, deg + 7, (t) => 1.85 + lift + 0.008 * Math.sin(Math.PI * t), 3))}
      fill="none"
      stroke={browColor}
      strokeWidth={girl ? 0.7 : 1}
      strokeLinecap="round"
    />
  );
  const smile = <path key="smile" d={path(sw(-24, 24, (t) => 1.665 - 0.035 * Math.sin(Math.PI * t)))} fill="none" stroke={mouth} strokeWidth={1.3} strokeLinecap="round" />;
  const cheeks = girl
    ? [-34, 34].map((deg) => {
        const p = at(deg, 1.72);
        return <ellipse key={`cheek${deg}`} cx={p.x} cy={p.y} rx={1.5} ry={0.9} fill="#e8789a" opacity={0.16} />;
      })
    : [];
  const eyes = [eye(-22), eye(22), ...(girl ? [lashes(-22), lashes(22)] : [])];
  const brows = (lift = 0) => [brow(-22, lift), brow(22, lift)];

  switch (f.face) {
    case "smile":
      return [...brows(), ...eyes, ...cheeks, smile];
    case "grin": {
      const top = sw(-27, 27, () => 1.71);
      const bottom = sw(27, -27, (t) => 1.71 - 0.075 * Math.sin(Math.PI * t));
      return [...brows(), ...eyes, ...cheeks, <path key="grin" d={path([...top, ...bottom], true)} fill="#ffffff" stroke={mouth} strokeWidth={1.1} strokeLinejoin="round" />];
    }
    case "glasses": {
      const lens = (deg: number) => {
        const p = at(deg, eyeZ);
        return <ellipse key={`lens${deg}`} cx={p.x} cy={p.y} rx={3.3} ry={3} fill="#cfe6f5" fillOpacity={deep ? 0.5 : 0.35} stroke={deep ? "#e9edf2" : DARK} strokeWidth={0.9} />;
      };
      const bridge = <path key="bridge" d={path(sw(-9, 9, () => eyeZ + 0.01, 2))} stroke={deep ? "#e9edf2" : DARK} strokeWidth={0.9} fill="none" />;
      return [...brows(0.012), ...eyes, lens(-22), lens(22), bridge, ...cheeks, smile];
    }
    case "cool": {
      const top = sw(-40, 40, () => 1.845);
      const lens = (a: number, b: number) => sw(a, b, (t) => 1.765 - 0.014 * Math.sin(Math.PI * t), 5);
      const shape = [...top, ...lens(40, 6), ...sw(6, -6, () => 1.815, 2), ...lens(-6, -40)];
      const glint = sw(-30, -20, (t) => 1.83 - 0.04 * t, 2);
      return [
        ...brows(0.01),
        <path key="shades" d={path(shape, true)} fill={DARK} stroke={deep ? "#c9d2de" : "none"} strokeWidth={0.6} />,
        <path key="glint" d={path(glint)} stroke="#ffffff" strokeOpacity={0.7} strokeWidth={0.8} />,
        ...cheeks,
        smile,
      ];
    }
    case "surprised": {
      const m = at(0, 1.67);
      return [...brows(0.025), ...eyes, ...cheeks, <ellipse key="o" cx={m.x} cy={m.y} rx={2} ry={2.6} fill={mouth} />];
    }
    case "wink":
      return [
        ...brows(),
        eye(-22),
        ...(girl ? [lashes(-22)] : []),
        <path key="wink" d={path(sw(13, 31, (t) => 1.785 + 0.02 * Math.sin(Math.PI * t), 4))} fill="none" stroke={deep ? "#f4e4da" : DARK} strokeWidth={1.3} strokeLinecap="round" />,
        ...cheeks,
        smile,
      ];
  }
}

/* Hair */

/** Where the hair stops on the visible half of the head, for each style. */
const HAIRLINE: Partial<Record<Figure["hair"], (deg: number) => number>> = {
  short: through([[-45, 1.8], [-32, 1.84], [-26, 1.95], [30, 1.95], [50, 1.86], [80, 1.78], [135, 1.72]]),
  buzz: through([[-45, 1.88], [-28, 1.94], [32, 1.96], [70, 1.9], [135, 1.84]]),
  curly: through([[-45, 1.76], [-30, 1.86], [32, 1.92], [70, 1.8], [135, 1.72]]),
  spiky: through([[-45, 1.82], [-28, 1.88], [30, 1.94], [60, 1.84], [135, 1.76]]),
  // Long hair falls past the chin on both sides of the face, down over the shoulders.
  long: through([[-65, 1.16], [-50, 1.22], [-45, 1.62], [-41, 1.93], [0, 1.98], [36, 1.93], [45, 1.84], [51, 1.6], [57, 1.22], [115, 1.16]]),
  ponytail: through([[-45, 1.82], [-28, 1.88], [-18, 1.96], [28, 1.96], [56, 1.86], [135, 1.8]]),
  bun: through([[-45, 1.82], [-28, 1.88], [-18, 1.96], [28, 1.96], [56, 1.86], [135, 1.8]]),
};

/** A small fringe: the hairline zigzags a little across the forehead. */
const fringe = (style: Figure["hair"], deg: number) =>
  (style === "short" || style === "spiky") && deg > -24 && deg < 28 ? (Math.floor((deg + 24) / 9) % 2 ? 0.018 : -0.004) : 0;

function shell(style: Figure["hair"], color: string): ReactNode {
  const low = HAIRLINE[style];
  if (!low) return null;
  const buzz = style === "buzz";
  const r = buzz ? 0.282 : HAIR_R;
  const topZ = buzz ? 2.03 : 2.05;
  const n = 40;
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const deg = SEEN[0] + ((SEEN[1] - SEEN[0]) * i) / n;
    const wave = style === "curly" ? 0.02 * Math.sin((deg / 180) * Math.PI * 9) : 0;
    const face = deg - FACE_TURN;
    return onHead(deg, low(face) - fringe(style, face) + wave, r);
  });
  const t = iso([0, 0, topZ]);
  const rx = RX * r;
  const dome = rx * (buzz ? 0.48 : style === "curly" ? 0.72 : 0.62);
  const s = shades(color);
  const outline = `${path(line)} L${t.x + rx} ${t.y} A${rx} ${dome} 0 0 0 ${t.x - rx} ${t.y} Z`;
  // The right side turns away from the light.
  const shade = [...line.slice(Math.round(n * 0.62)), { x: t.x + rx, y: t.y }, { x: t.x + rx * 0.45, y: t.y - dome * 0.88 }];
  const hx = t.x - rx * 0.32;
  const hy = t.y - dome * 0.55;
  return (
    <g key="hair" {...edge}>
      <path d={outline} fill={color} />
      <path d={path(shade, true)} fill={s.side} stroke="none" opacity={0.9} />
      {!buzz && <ellipse cx={hx} cy={hy} rx={rx * 0.3} ry={dome * 0.18} fill={s.top} stroke="none" transform={`rotate(-16 ${hx} ${hy})`} />}
      {/* Strands: a few soft lines from the crown toward the hairline. */}
      {!buzz &&
        [-10, 20, 50].map((deg) => {
          const from = { x: t.x - rx * 0.05, y: t.y - dome * 0.7 };
          const to = onHead(deg, low(deg - FACE_TURN) + 0.05, r);
          return <path key={`strand${deg}`} d={`M${from.x} ${from.y} Q${(from.x + to.x) / 2 - 2} ${(from.y + to.y) / 2} ${to.x} ${to.y}`} fill="none" stroke={s.side} strokeWidth={0.7} opacity={0.7} vectorEffect="non-scaling-stroke" />;
        })}
    </g>
  );
}

/** Where the top of the hair sits on screen, and how wide and tall its dome is. */
function crown(r = HAIR_R, domeK = 0.62) {
  const t = iso([0, 0, 2.05]);
  const rx = RX * r;
  return { t, rx, dome: rx * domeK };
}

/** Messy spiky hair: flat pointed chunks fanning out over the top and sides, and a jagged fringe. */
function spikes(color: string) {
  const s = shades(color);
  const { t, rx, dome } = crown();
  // [screen angle round the dome (0 = right, 90 = up), how far the tip reaches, width]
  const chunks: [number, number, number][] = [
    [172, 6, 16], [150, 8, 18], [128, 9, 16], [104, 10, 18], [84, 11, 16], [62, 9, 18], [40, 8, 16], [16, 6, 18], [-6, 4, 18],
  ];
  const out = chunks.map(([deg, reach, spread], i) => {
    const a = (deg * Math.PI) / 180;
    const base = (d: number) => {
      const b = ((deg + d) * Math.PI) / 180;
      return { x: t.x + rx * 0.92 * Math.cos(b), y: t.y - dome * 0.92 * Math.sin(b) };
    };
    // Tips lean a little toward the viewer's right, like hair pushed by a hand.
    const tip = { x: t.x + (rx + reach) * Math.cos(a) + 1.5, y: t.y - (dome + reach) * Math.sin(a) };
    return <polygon key={`spike${deg}`} points={[base(-spread), tip, base(spread), { x: t.x, y: t.y - dome * 0.2 }].map((p) => `${p.x},${p.y}`).join(" ")} fill={i % 3 === 0 ? s.top : i % 3 === 1 ? color : s.side} {...edge} />;
  });
  // A fringe of pointed strands over the forehead.
  const fringe = [-30, -14, 2, 18, 34].map((deg, i) => {
    const l = onHead(deg + FACE_TURN - 9, 1.95, HAIR_R);
    const r = onHead(deg + FACE_TURN + 9, 1.95, HAIR_R);
    const tip = onHead(deg + FACE_TURN + 4, i % 2 ? 1.88 : 1.86, HAIR_R);
    return <polygon key={`fringe${deg}`} points={[l, r, tip].map((p) => `${p.x},${p.y}`).join(" ")} fill={i % 2 ? color : s.top} {...edge} />;
  });
  return [...out, ...fringe];
}

/** Big curly hair: ringlets stacked into a full rounded mass. */
function ringlets(color: string, front: boolean) {
  const s = shades(color);
  const { t, rx } = crown();
  const bottom = iso([0, 0, 1.47]).y;
  const r = 2.9;
  const out: ReactNode[] = [];
  // Columns of curls; behind the head they fall to the shoulders, in front only round the face's edges.
  const columns = front ? [-1.2, 1.0, 1.2] : [-1.25, -1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.25];
  for (const k of columns) {
    const x = t.x + rx * k;
    const top = t.y - rx * 0.75 * Math.sqrt(Math.max(0, 1 - (k / 1.4) ** 2));
    const end = front ? bottom + 2 : bottom + 4 - Math.abs(k) * 2;
    for (let y = top, i = 0; y <= end; y += r * 1.25, i++) {
      const fill = i % 2 ? s.side : k < 0 ? color : tint(color, -0.06);
      out.push(<circle key={`curl${front ? "f" : "b"}${k}${i}`} cx={x + (i % 2 ? 0.8 : -0.8)} cy={y} r={r} fill={fill} {...edge} />);
    }
  }
  if (front) {
    // A row of curls along the hairline and over the top of the dome.
    for (let i = 0; i <= 8; i++) {
      const deg = -36 + FACE_TURN + i * 10;
      const p = onHead(deg, 1.975 + 0.012 * (i % 2), HAIR_R);
      out.push(<circle key={`brow${i}`} cx={p.x} cy={p.y} r={r * 0.95} fill={i % 2 ? color : s.top} {...edge} />);
    }
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (0.08 + (0.84 * i) / 6);
      out.push(<circle key={`top${i}`} cx={t.x + rx * 1.02 * Math.cos(a)} cy={t.y - rx * 0.72 * Math.sin(a)} r={r * 1.05} fill={i % 2 ? s.top : color} {...edge} />);
    }
  }
  return out;
}

/** Long hair's front: a fringe swept across the forehead, tapering to a point at one side. */
function longFront(color: string) {
  const s = shades(color);
  const T = FACE_TURN;
  const sweepLine = (from: number, to: number, z: (k: number) => number) =>
    Array.from({ length: 11 }, (_, i) => onHead(from + ((to - from) * i) / 10, z(i / 10), HAIR_R + 0.004));
  // The top runs along the crown; the lower edge curves up from a point beside the right eye.
  const top = sweepLine(-38 + T, 30 + T, () => 1.995);
  const edgeLine = sweepLine(46 + T, -38 + T, (k) => 1.8 + 0.17 * Math.sqrt(k));
  // Strands down the hair falling at each side of the face.
  const strands = [-40, 92, 110, 126].map((deg) => (
    <path key={`fall${deg}`} d={path([onHead(deg, 1.9, HAIR_R), onHead(deg + 2, 1.24, HAIR_R)])} fill="none" stroke={s.side} strokeWidth={0.8} strokeLinecap="round" />
  ));
  return [
    ...strands,
    <path key="sweep" d={path([...top, ...edgeLine], true)} fill={color} {...edge} />,
    <path key="sweepStrand" d={path(sweepLine(-22 + T, 38 + T, (k) => 1.985 - 0.15 * k))} fill="none" stroke={s.side} strokeWidth={0.7} />,
    <path key="sweepShine" d={path(sweepLine(-30 + T, -6 + T, () => 1.97))} fill="none" stroke={s.top} strokeWidth={1.2} strokeLinecap="round" />,
  ];
}

function ponytail(color: string) {
  const tie = iso([0.06, -0.3, 1.92]);
  const tip = iso([0.24, -0.44, 1.46]);
  const dx = tip.x - tie.x;
  const dy = tip.y - tie.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const w = 0.1 * TILE;
  const mid = (k: number, side: number, width: number) => ({ x: tie.x + dx * k + nx * width * side, y: tie.y + dy * k + ny * width * side });
  const s = shades(color);
  return (
    <g key="ponytail" {...edge}>
      <path d={path([mid(0, 1, w * 0.55), mid(0.4, 1, w), mid(0.8, 1, w * 0.5), tip, mid(0.8, -1, w * 0.45), mid(0.4, -1, w * 0.85), mid(0, -1, w * 0.5)], true)} fill={s.side} />
      <ellipse cx={tie.x} cy={tie.y} rx={w * 0.55} ry={w * 0.35} fill="#e8693f" />
    </g>
  );
}

/** Hair drawn before the body: what hangs down the back. */
export function hairBehind(f: Figure, color: string): ReactNode[] {
  if (f.hair === "curly") return ringlets(tint(color, -0.08), false);
  if (f.hair !== "long") return [];
  const { t, rx } = crown();
  const hem = iso([0, 0, 1.06]).y;
  const half = rx * 1.22;
  const s = shades(color);
  // A curtain down the back, wider than the shoulders, ending in soft layered points.
  const hemPoints = Array.from({ length: 7 }, (_, i) => {
    const u = i / 6;
    return { x: t.x + half - half * 2 * u, y: hem - 3 * Math.cos(Math.PI * (u - 0.5)) * -1 + (i % 2 ? -5 : 0) };
  });
  const curtain = [{ x: t.x - rx, y: t.y - 4 }, { x: t.x + rx, y: t.y - 4 }, { x: t.x + half, y: t.y + 10 }, ...hemPoints, { x: t.x - half, y: t.y + 10 }];
  return [<path key="hairBack" d={path(curtain, true)} fill={s.side} {...edge} />];
}

/** Hair drawn just before the head: what sits behind it but shows past its edge. */
export function hairBehindHead(f: Figure, color: string): ReactNode[] {
  return f.hair === "ponytail" ? [ponytail(color)] : [];
}

/** Hair drawn over the head. */
export function hairOnHead(f: Figure, color: string, skin: string): ReactNode[] {
  if (f.hair === "bald") return [cylinder("stud", [0, 0], [2.02, 2.1], 0.14, skin)];
  // A buzz cut lets the skin show through a little.
  const tone = f.hair === "buzz" ? tint(color, 0.18) : color;
  const out: ReactNode[] = [shell(f.hair, tone)];
  if (f.hair === "spiky") out.push(...spikes(color));
  if (f.hair === "curly") out.push(...ringlets(color, true));
  if (f.hair === "long") out.push(...longFront(color));
  if (f.hair === "bun") {
    const c = iso([-0.02, -0.12, 2.22]);
    out.push(
      <g key="bun" {...edge}>
        <circle cx={c.x} cy={c.y} r={0.15 * TILE} fill={tint(color, 0.08)} />
        <path d={`M${c.x - 3.2} ${c.y - 1} Q${c.x} ${c.y - 4} ${c.x + 3.2} ${c.y - 1}`} fill="none" stroke={shades(color).side} strokeWidth={0.8} />
      </g>,
    );
  }
  return out;
}
