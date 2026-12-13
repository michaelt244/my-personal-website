import type { ReactNode } from "react";
import type { Figure } from "@/lib/guestbook";
import { iso, TILE, type Vec3 } from "@/lib/iso";
import { box, cylinder, DARK, edge, face, flatCircle, onQuad, path, type Range, stroke, tint } from "./draw";

/**
 * What a figure carries or has beside it. Held things go in the right hand; everything else
 * stands on the ground to the figure's right. Brand nods are drawn in the spirit of the real
 * thing, without logos.
 */

type Placed = { hand?: ReactNode[]; head?: ReactNode[]; behindHead?: ReactNode[]; ground?: ReactNode[] };

/* Laptops: open on the ground, screen toward the viewer. */

function laptop(kind: "macbook" | "windows"): ReactNode[] {
  const mac = kind === "macbook";
  const body = mac ? "#c9ced6" : "#3b404c";
  const keys = mac ? "#2a2e36" : "#1e2128";
  const x: Range = [0.58, 1.18];
  const lid = onQuad([[x[0], 0.18, 0.035], [x[1], 0.18, 0.035], [x[1], 0.08, 0.45], [x[0], 0.08, 0.45]]);
  const screen = (u0: number, u1: number, v0: number, v1: number): Vec3[] => {
    const at = (u: number, v: number) => lid(0.05 + 0.9 * u, 0.07 + 0.86 * v);
    return [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  };
  const out: ReactNode[] = [
    face(`${kind}Lid`, [lid(0, 0), lid(1, 0), lid(1, 1), lid(0, 1)], mac ? "#1d2027" : "#15171c"),
    face(`${kind}Lidedge`, [lid(1, 0), [x[1] + 0.02, 0.18, 0.035], [x[1] + 0.02, 0.08, 0.45], lid(1, 1)], tint(body, -0.2)),
  ];
  if (mac) {
    // A wallpaper with a soft wave, the menu bar across the top and the dock at the bottom.
    out.push(face("macScreen", screen(0, 1, 0, 1), "#3d4fa8", { stroke: "none" }));
    out.push(face("macWave", [...screen(0, 1, 0, 0.45).slice(0, 2), screen(1, 1, 0, 0.7)[2], screen(0.5, 0.5, 0, 0.35)[2], screen(0, 0, 0, 0.6)[2]], "#8a5cc8", { stroke: "none" }));
    out.push(face("macMenu", screen(0, 1, 0.9, 1), "#ffffff", { stroke: "none", fillOpacity: 0.75 }));
    out.push(face("macDock", screen(0.28, 0.72, 0.06, 0.17), "#ffffff", { stroke: "none", fillOpacity: 0.55 }));
    ["#e8693f", "#5cc8b8", "#e8b13f", "#7a5cc8"].forEach((color, i) => {
      const p = iso(screen(0.34 + i * 0.1, 0.34 + i * 0.1, 0.115, 0.115)[0]);
      out.push(<circle key={`dock${i}`} cx={p.x} cy={p.y} r={0.9} fill={color} />);
    });
  } else {
    // A blue desktop with a couple of windows open and the taskbar along the bottom.
    out.push(face("winScreen", screen(0, 1, 0, 1), "#1565c0", { stroke: "none" }));
    out.push(face("winGlow", screen(0.45, 1, 0.3, 1), "#4f9be8", { stroke: "none", fillOpacity: 0.55 }));
    out.push(face("winWindow1", screen(0.08, 0.5, 0.35, 0.8), "#f3f5f8", { stroke: "none", fillOpacity: 0.9 }));
    out.push(face("winWindow2", screen(0.4, 0.78, 0.25, 0.62), "#dfe5ec", { stroke: "none" }));
    out.push(face("winBar", screen(0, 1, 0, 0.13), "#0d2b52", { stroke: "none" }));
    [0.42, 0.5, 0.58].forEach((u, i) => {
      const p = iso(screen(u, u, 0.065, 0.065)[0]);
      out.push(<rect key={`winIcon${i}`} x={p.x - 0.8} y={p.y - 0.8} width={1.6} height={1.6} fill="#9fc9f5" />);
    });
  }
  out.push(box(`${kind}Base`, x, [0.18, 0.58], [0, 0.035], body));
  const deck = onQuad([[x[0] + 0.04, 0.22, 0.035], [x[1] - 0.04, 0.22, 0.035], [x[1] - 0.04, 0.4, 0.035], [x[0] + 0.04, 0.4, 0.035]]);
  out.push(face(`${kind}Keys`, [deck(0, 0), deck(1, 0), deck(1, 1), deck(0, 1)], keys));
  // Rows and columns of keys.
  [0.33, 0.66].forEach((v) => out.push(stroke(`row${v}`, [deck(0, v), deck(1, v)], tint(keys, 0.25), 0.5)));
  Array.from({ length: 7 }, (_, i) => (i + 1) / 8).forEach((u) => out.push(stroke(`col${u}`, [deck(u, 0), deck(u, 1)], tint(keys, 0.25), 0.5)));
  out.push(face(`${kind}Pad`, [[0.78, 0.44, 0.035], [0.98, 0.44, 0.035], [0.98, 0.55, 0.035], [0.78, 0.55, 0.035]], tint(body, mac ? -0.06 : 0.1)));
  return out;
}

/* A graphics card lying on its back: two fans up, green accents, the bracket at the end. */

function gpu(): ReactNode[] {
  const out: ReactNode[] = [box("gpuCard", [0.52, 1.28], [0.22, 0.52], [0, 0.11], "#24272e")];
  out.push(face("gpuFingers", [[0.7, 0.522, 0], [1.0, 0.522, 0], [1.0, 0.522, 0.03], [0.7, 0.522, 0.03]], "#d4a84a", { stroke: "none" }));
  out.push(stroke("gpuAccent1", [[0.54, 0.245, 0.11], [1.26, 0.245, 0.11]], "#76b900", 1.3));
  out.push(stroke("gpuAccent2", [[0.54, 0.495, 0.11], [1.26, 0.495, 0.11]], "#76b900", 1.3));
  out.push(stroke("gpuAccent3", [[1.28, 0.24, 0.03], [1.28, 0.5, 0.03]], "#76b900", 1.3));
  for (const cx of [0.72, 1.06]) {
    out.push(flatCircle(`fan${cx}`, [cx, 0.37], 0.11, 0.125, "#3a3f48"));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const b = a + 0.9;
      out.push(stroke(`blade${cx}${i}`, [[cx + Math.cos(a) * 0.04, 0.37 + Math.sin(a) * 0.04, 0.11], [cx + Math.cos(b) * 0.115, 0.37 + Math.sin(b) * 0.115, 0.11]], "#6b7280", 0.7));
    }
    out.push(flatCircle(`hub${cx}`, [cx, 0.37], 0.11, 0.04, "#1a1d23"));
  }
  out.push(box("gpuBracket", [1.28, 1.31], [0.2, 0.54], [0, 0.18], "#b9c0ca"));
  return out;
}

/* A proper soccer ball: a dark pentagon in the middle, patches round the edge, the seams between. */

function ball(): ReactNode[] {
  const c = iso([0.86, 0.46, 0.21]);
  const r = 0.21 * TILE;
  const pentagon = (cx: number, cy: number, size: number, rot: number, squash = 1, toward = 0) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = rot + (i / 5) * Math.PI * 2;
      let dx = Math.cos(a) * size;
      let dy = Math.sin(a) * size;
      // Patches near the edge are seen at an angle: flatten them along the line to the centre.
      const along = dx * Math.cos(toward) + dy * Math.sin(toward);
      dx -= Math.cos(toward) * along * (1 - squash);
      dy -= Math.sin(toward) * along * (1 - squash);
      return { x: cx + dx, y: cy + dy };
    });
  const mid = { x: c.x - r * 0.12, y: c.y - r * 0.1 };
  const center = pentagon(mid.x, mid.y, r * 0.3, -Math.PI / 2);
  const patches = center.map((v) => {
    const toward = Math.atan2(v.y - c.y, v.x - c.x);
    const at = { x: c.x + Math.cos(toward) * r * 0.8, y: c.y + Math.sin(toward) * r * 0.8 };
    return { at, shape: pentagon(at.x, at.y, r * 0.24, toward + Math.PI, 0.55, toward), from: v };
  });
  return [
    <ellipse key="ballShadow" cx={iso([0.86, 0.46, 0]).x} cy={iso([0.86, 0.46, 0]).y} rx={r * 1.05} ry={r * 0.45} fill={DARK} opacity={0.15} />,
    <g key="ball">
      <circle cx={c.x} cy={c.y} r={r} fill="#ffffff" {...edge} />
      {patches.map(({ from, at }, i) => (
        <path key={`seam${i}`} d={path([from, { x: (from.x + at.x) / 2, y: (from.y + at.y) / 2 }])} stroke="#9aa7b8" strokeWidth={0.6} />
      ))}
      <path d={path(center, true)} fill={DARK} />
      {patches.map(({ shape }, i) => (
        <path key={`patch${i}`} d={path(shape, true)} fill={DARK} />
      ))}
      <path d={`M${c.x + r * 0.2} ${c.y + r * 0.98} A${r} ${r} 0 0 0 ${c.x + r * 0.98} ${c.y + r * 0.2} A${r * 1.15} ${r * 1.15} 0 0 1 ${c.x + r * 0.2} ${c.y + r * 0.98} Z`} fill={DARK} opacity={0.14} />
      <circle cx={c.x} cy={c.y} r={r} fill="none" {...edge} />
    </g>,
  ];
}

/* Pets and a robotaxi. */

/** A small orange critter: a wide body, arms out to each side, four legs at the corners. */
function claudePet(): ReactNode[] {
  const body = "#d97757";
  const dark = tint(body, -0.25);
  const leg = (x: number, y: number, i: number) => box(`clawdLeg${i}`, [x, x + 0.06], [y, y + 0.06], [0, 0.12], dark);
  const eye = (x: number) => face(`clawdEye${x}`, [[x, 0.562, 0.24], [x + 0.045, 0.562, 0.24], [x + 0.045, 0.562, 0.35], [x, 0.562, 0.35]], DARK, { stroke: "none" });
  const shadow = iso([0.88, 0.46, 0]);
  return [
    <ellipse key="clawdShadow" cx={shadow.x} cy={shadow.y} rx={17} ry={7} fill={DARK} opacity={0.14} />,
    // The far legs and arm first, then the body, then what stands in front of it.
    leg(0.64, 0.34, 0),
    leg(1.08, 0.34, 1),
    box("clawdArmL", [0.5, 0.6], [0.41, 0.5], [0.22, 0.31], body),
    box("clawdBody", [0.6, 1.16], [0.34, 0.56], [0.12, 0.44], body),
    leg(0.64, 0.5, 2),
    leg(1.08, 0.5, 3),
    box("clawdArmR", [1.16, 1.26], [0.41, 0.5], [0.22, 0.31], body),
    eye(0.76),
    eye(0.95),
  ];
}

/** A little blue cloud-headed robot with a terminal for a face. */
function openaiPet(): ReactNode[] {
  const b = iso([0.88, 0.42, 0]);
  const blue = "#6574f2";
  const light = "#8b97ff";
  const dark = "#4a56c9";
  // The head is a cloud: overlapping puffs, outlined as one shape by drawing the outlines first.
  const puffs: [number, number, number][] = [
    [-7, -21, 5.5], [7, -21, 5.5], [-3.5, -26, 5.5], [4, -26.5, 5.5], [0, -20, 7.5], [-8.5, -16, 4.5], [8.5, -16, 4.5], [0, -15, 7],
  ];
  const mono = "var(--font-plex-mono), monospace";
  return [
    <ellipse key="cloudShadow" cx={b.x} cy={b.y} rx={11} ry={4.5} fill={DARK} opacity={0.15} />,
    <g key="cloudBot">
      <rect x={b.x - 5} y={b.y - 4} width={3.6} height={4} rx={1.4} fill={dark} {...edge} />
      <rect x={b.x + 1.4} y={b.y - 4} width={3.6} height={4} rx={1.4} fill={dark} {...edge} />
      <ellipse cx={b.x - 7.4} cy={b.y - 7.2} rx={2} ry={2.6} fill={dark} {...edge} />
      <ellipse cx={b.x + 7.4} cy={b.y - 7.2} rx={2} ry={2.6} fill={dark} {...edge} />
      <rect x={b.x - 6.5} y={b.y - 11} width={13} height={8} rx={3} fill={blue} {...edge} />
      <text x={b.x} y={b.y - 6.6} textAnchor="middle" dominantBaseline="middle" fontFamily={mono} fontWeight={700} fontSize={3.6} fill="#c7f0ff">
        {">-"}
      </text>
      {puffs.map(([x, y, r], i) => (
        <circle key={`o${i}`} cx={b.x + x} cy={b.y + y} r={r} fill={blue} stroke="var(--edge)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      ))}
      {puffs.map(([x, y, r], i) => (
        <circle key={`f${i}`} cx={b.x + x} cy={b.y + y} r={r} fill={i < 4 ? light : blue} />
      ))}
      <rect x={b.x - 7} y={b.y - 23} width={14} height={9} rx={2.5} fill="#1d2233" stroke="var(--edge)" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
      <text x={b.x - 1.2} y={b.y - 18.3} textAnchor="middle" dominantBaseline="middle" fontFamily={mono} fontWeight={700} fontSize={5.5} fill="#7fe3ff">
        {">_"}
      </text>
    </g>,
  ];
}

/** Text written flat on a box's front (+y) face, following its slant. */
function onFront(key: string, at: Vec3, text: string, color: string, size: number) {
  const p = iso(at);
  return (
    <text
      key={key}
      transform={`matrix(${Math.cos(Math.PI / 6)} 0.5 0 1 ${p.x} ${p.y})`}
      textAnchor="middle"
      dominantBaseline="middle"
      fontFamily="var(--font-plex-mono), monospace"
      fontWeight={700}
      fontSize={size}
      fill={color}
    >
      {text}
    </text>
  );
}

/** A friendly white builder robot in a blue hard hat, with code on its chest. */
function ibmBob(): ReactNode[] {
  const blue = "#0f62fe";
  const white = "#f2f4f8";
  const grey = "#c1c7cd";
  const eye = (x: number) => {
    const p = iso([x, 0.552, 0.505]);
    return (
      <g key={`bobEye${x}`}>
        <ellipse cx={p.x} cy={p.y} rx={2.1} ry={2.5} fill={DARK} />
        <circle cx={p.x - 0.6} cy={p.y - 0.8} r={0.6} fill="#ffffff" />
      </g>
    );
  };
  const smile = Array.from({ length: 7 }, (_, i) => iso([0.83 + (0.09 * i) / 6, 0.552, 0.43 - 0.025 * Math.sin((Math.PI * i) / 6)]));
  return [
    <ellipse key="bobShadow" cx={iso([0.87, 0.43, 0]).x} cy={iso([0.87, 0.43, 0]).y} rx={13} ry={5.5} fill={DARK} opacity={0.15} />,
    box("bobFootL", [0.73, 0.84], [0.34, 0.56], [0, 0.06], blue),
    box("bobFootR", [0.9, 1.01], [0.34, 0.56], [0, 0.06], blue),
    box("bobArmL", [0.67, 0.72], [0.36, 0.5], [0.12, 0.31], grey),
    box("bobBody", [0.72, 1.02], [0.32, 0.54], [0.06, 0.34], white),
    face("bobPlate", [[0.77, 0.542, 0.1], [0.97, 0.542, 0.1], [0.97, 0.542, 0.28], [0.77, 0.542, 0.28]], "#ffffff"),
    onFront("bobCode", [0.87, 0.545, 0.19], "</>", blue, 5),
    box("bobArmR", [1.02, 1.07], [0.36, 0.5], [0.12, 0.31], grey),
    box("bobEarL", [0.68, 0.71], [0.38, 0.48], [0.43, 0.55], grey),
    box("bobHead", [0.71, 1.03], [0.31, 0.55], [0.34, 0.62], white),
    box("bobEarR", [1.03, 1.06], [0.38, 0.48], [0.43, 0.55], grey),
    eye(0.8),
    eye(0.95),
    <path key="bobSmile" d={path(smile)} fill="none" stroke={DARK} strokeWidth={1.1} strokeLinecap="round" />,
    // The hard hat: a brim, a dome and a ridge down the middle.
    flatCircle("bobBrim", [0.87, 0.44], 0.62, 0.2, blue),
    cylinder("bobHat", [0.87, 0.43], [0.62, 0.73], 0.15, "#3d5afe"),
    box("bobRidge", [0.85, 0.89], [0.29, 0.57], [0.73, 0.76], "#6d4cf5"),
  ];
}

/** A boxy two way robotaxi in mint: glass doors in the middle, wheels at the corners, sensors on the roof. */
function robotaxi(): ReactNode[] {
  const shell = "#a9dcd3";
  const glass = "#1f262f";
  const y1 = 0.62;
  const x1 = 1.34;
  // A wheel stands in the long side's plane; the white X is its hub.
  const wheel = (key: string, cx: number) => {
    const at = (t: number, r: number): Vec3 => [cx + Math.cos(t) * r, y1 + 0.03, 0.1 + Math.sin(t) * r];
    const rim = Array.from({ length: 16 }, (_, i) => iso(at((i / 16) * Math.PI * 2, 0.1)));
    const spoke = (t: number) => <path key={`${key}${t}`} d={path([iso(at(t, 0.025)), iso(at(t, 0.07))])} stroke="#f3f5f8" strokeWidth={2} strokeLinecap="round" />;
    return (
      <g key={key}>
        <path d={path(rim, true)} fill="#15181d" {...edge} />
        {[0.25, 0.75, 1.25, 1.75].map((k) => spoke(k * Math.PI))}
      </g>
    );
  };
  const sensor = (key: string, x: number, y: number) => [
    box(`${key}Stalk`, [x - 0.02, x + 0.02], [y - 0.02, y + 0.02], [0.5, 0.58], "#2a2e36"),
    box(`${key}Head`, [x - 0.04, x + 0.04], [y - 0.04, y + 0.04], [0.58, 0.63], "#2a2e36"),
  ];
  return [
    <ellipse key="taxiShadow" cx={iso([0.92, 0.38, 0]).x} cy={iso([0.92, 0.38, 0]).y} rx={30} ry={12} fill={DARK} opacity={0.12} />,
    ...sensor("sBack", 0.54, 0.16),
    box("taxiBody", [0.5, x1], [0.14, y1], [0.06, 0.5], shell),
    box("taxiRoofBar1", [0.62, 0.74], [0.22, 0.54], [0.5, 0.53], "#2a2e36"),
    box("taxiRoofBar2", [1.1, 1.22], [0.22, 0.54], [0.5, 0.53], "#2a2e36"),
    // Long side: a window at each end, sliding glass doors in the middle.
    face("taxiWinA", [[0.55, y1, 0.26], [0.73, y1, 0.26], [0.73, y1, 0.46], [0.55, y1, 0.46]], glass),
    face("taxiDoors", [[0.77, y1, 0.09], [1.07, y1, 0.09], [1.07, y1, 0.47], [0.77, y1, 0.47]], glass),
    stroke("taxiDoorSeam", [[0.92, y1, 0.09], [0.92, y1, 0.47]], "#4a5361", 0.8),
    face("taxiWinB", [[1.11, y1, 0.26], [1.29, y1, 0.26], [1.29, y1, 0.46], [1.11, y1, 0.46]], glass),
    face("taxiGlint", [[0.8, y1, 0.3], [0.86, y1, 0.3], [0.9, y1, 0.44], [0.84, y1, 0.44]], "#ffffff", { stroke: "none", fillOpacity: 0.2 }),
    // The end: a big windscreen, lamps either side.
    face("taxiScreen", [[x1, 0.2, 0.24], [x1, 0.56, 0.24], [x1, 0.56, 0.47], [x1, 0.2, 0.47]], glass),
    face("taxiLampL", [[x1, 0.17, 0.16], [x1, 0.22, 0.16], [x1, 0.22, 0.19], [x1, 0.17, 0.19]], "#e8b13f", { stroke: "none" }),
    face("taxiLampR", [[x1, 0.54, 0.16], [x1, 0.59, 0.16], [x1, 0.59, 0.19], [x1, 0.54, 0.19]], "#e8b13f", { stroke: "none" }),
    ...sensor("sLeft", 0.54, 0.6),
    ...sensor("sRight", 1.3, 0.16),
    ...sensor("sFront", 1.3, 0.6),
    wheel("wheelA", 0.63),
    wheel("wheelB", 1.21),
  ];
}

/* Held things. */

function coffee(handX: number): ReactNode[] {
  return [
    cylinder("cup", [handX, 0.17], [0.74, 0.98], 0.085, "#f3f5f8"),
    cylinder("sleeve", [handX, 0.17], [0.8, 0.9], 0.09, "#c08552"),
    cylinder("lid", [handX, 0.17], [0.98, 1.01], 0.092, "#dfe5ec"),
  ];
}

function rod(handX: number): ReactNode[] {
  const hand = iso([handX, 0.06, 0.84]);
  const tip = iso([handX + 0.24, 0.6, 2.55]);
  const bob = iso([handX + 0.36, 0.86, 0.86]);
  const reel = iso([handX + 0.02, 0.14, 1.0]);
  return [
    <g key="rod" strokeLinecap="round">
      <path d={`M${hand.x} ${hand.y} L${tip.x} ${tip.y}`} stroke="var(--edge)" strokeWidth={3} />
      <path d={`M${hand.x} ${hand.y} L${tip.x} ${tip.y}`} stroke="#9a6a3c" strokeWidth={1.6} />
      <circle cx={reel.x} cy={reel.y} r={2} fill="#9aa7b8" {...edge} />
      <path d={`M${tip.x} ${tip.y} Q${tip.x + 6} ${(tip.y + bob.y) / 2} ${bob.x} ${bob.y}`} fill="none" stroke="var(--ink-2)" strokeWidth={0.8} />
      <circle cx={bob.x} cy={bob.y} r={2.4} fill="#e8693f" {...edge} />
      <path d={`M${bob.x - 2.4} ${bob.y} A2.4 2.4 0 0 0 ${bob.x + 2.4} ${bob.y} Z`} fill="#ffffff" />
    </g>,
  ];
}

function headphones(): Placed {
  const band = Array.from({ length: 11 }, (_, i) => {
    const x = -0.31 + (0.62 * i) / 10;
    return iso([x, 0, 2.06 + 0.17 * Math.sqrt(Math.max(0, 1 - (x / 0.31) ** 2))]);
  });
  return {
    behindHead: [box("cupL", [-0.35, -0.27], [-0.1, 0.1], [1.7, 1.92], "#2b2f3a")],
    head: [
      <path key="band" d={path(band)} fill="none" stroke="var(--edge)" strokeWidth={3.6} strokeLinecap="round" />,
      <path key="bandIn" d={path(band)} fill="none" stroke="#3a3f48" strokeWidth={2.2} strokeLinecap="round" />,
      box("cupR", [0.27, 0.35], [-0.1, 0.1], [1.7, 1.92], "#2b2f3a"),
      face("cupRing", [[0.352, -0.07, 1.73], [0.352, 0.07, 1.73], [0.352, 0.07, 1.89], [0.352, -0.07, 1.89]], "#5cc8b8", { stroke: "none", fillOpacity: 0.85 }),
    ],
  };
}

export function gear(f: Figure, handX: number): Placed {
  switch (f.item) {
    case "macbook":
    case "windows":
      return { ground: laptop(f.item) };
    case "gpu":
      return { ground: gpu() };
    case "ball":
      return { ground: ball() };
    case "claude":
      return { ground: claudePet() };
    case "openai":
      return { ground: openaiPet() };
    case "bob":
      return { ground: ibmBob() };
    case "zoox":
      return { ground: robotaxi() };
    case "coffee":
      return { hand: coffee(handX) };
    case "rod":
      return { head: rod(handX) };
    case "headphones":
      return headphones();
    case "none":
      return {};
  }
}
