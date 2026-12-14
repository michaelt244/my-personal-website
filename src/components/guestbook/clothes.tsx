import type { ReactNode } from "react";
import type { Figure } from "@/lib/guestbook";
import { iso, type Vec3 } from "@/lib/iso";
import { box, contrast, edge, face, lightness, onQuad, type Range, shades, stroke, tint } from "./draw";

/** The body below the head: legs and shoes, hips, torso and arms, dressed in the chosen clothes. */

const SHOE = "#2b2f3a";
const SOCK = "#f3f5f8";

/** Shoulders and waist: the girl figure is a little slimmer. */
export function frame(body: Figure["body"]) {
  return body === "girl"
    ? { waist: 0.35, shoulder: 0.26, armL: [-0.44, -0.31] as Range, armR: [0.31, 0.44] as Range }
    : { waist: 0.38, shoulder: 0.29, armL: [-0.47, -0.33] as Range, armR: [0.33, 0.47] as Range };
}

const LEGS: Range[] = [
  [-0.36, -0.02],
  [0.02, 0.36],
];

/** Legs, shoes and hips, back to front. */
export function lowerBody(f: Figure, pants: string, skin: string): ReactNode[] {
  const out: ReactNode[] = [];
  const bare = f.bottom === "shorts" || f.bottom === "skirt";
  LEGS.forEach((x, i) => {
    const k = `leg${i}`;
    out.push(box(`${k}shoe`, [x[0] - 0.005, x[1] + 0.005], [-0.2, 0.25], [0, 0.09], SHOE));
    if (bare) {
      out.push(box(`${k}sock`, [x[0] + 0.03, x[1] - 0.03], [-0.17, 0.17], [0.09, 0.15], SOCK));
      out.push(box(`${k}skin`, [x[0] + 0.04, x[1] - 0.04], [-0.16, 0.16], [0.15, f.bottom === "shorts" ? 0.42 : 0.72], skin));
      if (f.bottom === "shorts") out.push(box(`${k}short`, x, [-0.2, 0.2], [0.42, 0.72], pants));
      return;
    }
    out.push(box(k, x, [-0.2, 0.2], [0.09, 0.72], pants));
    const mid = (x[0] + x[1]) / 2;
    if (f.bottom === "jeans") {
      out.push(stroke(`${k}seam`, [[mid, 0.2, 0.16], [mid, 0.2, 0.7]], tint(pants, 0.35), 0.8));
      out.push(...cuff(k, x, [0.09, 0.15], tint(pants, 0.12)));
    }
    if (f.bottom === "cargo") {
      // A flap pocket on the outside of each leg, and a seam down the front.
      out.push(face(`${k}pocket`, [[x[1], -0.12, 0.3], [x[1], 0.12, 0.3], [x[1], 0.12, 0.47], [x[1], -0.12, 0.47]], tint(pants, -0.1)));
      out.push(face(`${k}flap`, [[x[1], -0.13, 0.43], [x[1], 0.13, 0.43], [x[1], 0.13, 0.49], [x[1], -0.13, 0.49]], tint(pants, -0.22)));
      out.push(stroke(`${k}seam`, [[mid, 0.2, 0.12], [mid, 0.2, 0.7]], tint(pants, -0.25), 0.8));
    }
    if (f.bottom === "joggers") {
      out.push(...cuff(k, x, [0.09, 0.17], tint(pants, -0.25)));
      out.push(face(`${k}stripe`, [[x[1], -0.035, 0.18], [x[1], 0.035, 0.18], [x[1], 0.035, 0.71], [x[1], -0.035, 0.71]], contrast(pants), { stroke: "none" }));
    }
  });
  out.push(box("hips", [-0.38, 0.38], [-0.21, 0.21], [0.72, 0.84], pants));
  if (f.bottom === "jeans") {
    out.push(face("belt", [[-0.38, 0.21, 0.78], [0.38, 0.21, 0.78], [0.38, 0.21, 0.84], [-0.38, 0.21, 0.84]], "#3a2a20"));
    out.push(face("buckle", [[-0.05, 0.212, 0.785], [0.05, 0.212, 0.785], [0.05, 0.212, 0.835], [-0.05, 0.212, 0.835]], "#d4a84a"));
  }
  if (f.bottom === "skirt") {
    const s = shades(pants);
    out.push(
      <g key="skirt" {...edge}>
        <polygon points={pts([[0.38, -0.21, 0.86], [0.38, 0.21, 0.86], [0.47, 0.28, 0.36], [0.47, -0.28, 0.36]])} fill={s.side} />
        <polygon points={pts([[-0.38, 0.21, 0.86], [0.38, 0.21, 0.86], [0.47, 0.28, 0.36], [-0.47, 0.28, 0.36]])} fill={s.front} />
      </g>,
      // Pleats.
      ...[-0.24, 0, 0.24].map((u) => stroke(`pleat${u}`, [[u * 0.86, 0.212, 0.84], [u * 1.1, 0.282, 0.4]], s.side, 0.8)),
    );
  }
  return out;
}

/** A band painted round the bottom of a leg: on its front and outer side only, so nothing shows through. */
function cuff(k: string, [x0, x1]: Range, [z0, z1]: Range, color: string) {
  const s = shades(color);
  return [
    face(`${k}cuffFront`, [[x0, 0.2, z0], [x1, 0.2, z0], [x1, 0.2, z1], [x0, 0.2, z1]], s.front),
    face(`${k}cuffSide`, [[x1, 0.2, z0], [x1, -0.2, z0], [x1, -0.2, z1], [x1, 0.2, z1]], s.side),
  ];
}

function pts(vs: Vec3[]) {
  return vs.map((v) => `${iso(v).x},${iso(v).y}`).join(" ");
}

/**
 * A shell jacket's second colour, for its shoulders and sleeves: the chosen colour pulled
 * darker and toward olive grey, so any colour gets the two tone look of a technical shell.
 */
export function yokeOf(color: string) {
  const grey = [0x5b, 0x60, 0x55];
  const c = [1, 3, 5].map((i, k) => Math.round(parseInt(color.slice(i, i + 2), 16) * 0.45 + grey[k] * 0.55));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** The torso and the print on it. */
export function torso(f: Figure, shirt: string, skin: string): ReactNode[] {
  const { waist: wb, shoulder: wt } = frame(f.body);
  const front = onQuad([[-wb, 0.2, 0.84], [wb, 0.2, 0.84], [wt, 0.2, 1.5], [-wt, 0.2, 1.5]]);
  const side = onQuad([[wb, 0.2, 0.84], [wb, -0.2, 0.84], [wt, -0.2, 1.5], [wt, 0.2, 1.5]]);
  const s = shades(shirt);
  const detail = contrast(shirt);
  const out: ReactNode[] = [
    <g key="torso" {...edge}>
      <polygon points={pts([side(0, 0), side(1, 0), side(1, 1), side(0, 1)])} fill={s.side} />
      <polygon points={pts([front(0, 0), front(1, 0), front(1, 1), front(0, 1)])} fill={s.front} />
      <polygon points={pts([[-wt, -0.2, 1.5], [wt, -0.2, 1.5], [wt, 0.2, 1.5], [-wt, 0.2, 1.5]])} fill={s.top} />
    </g>,
  ];
  const band = (key: string, quad: typeof front, v0: number, v1: number, color: string) =>
    face(key, [quad(0, v0), quad(1, v0), quad(1, v1), quad(0, v1)], color, { stroke: "none" });

  switch (f.top) {
    case "tee":
      out.push(face("neck", [front(0.33, 1), front(0.67, 1), front(0.6, 0.88), front(0.5, 0.85), front(0.4, 0.88)], skin));
      break;
    case "tank":
      // Bare shoulders and a scoop neck.
      out.push(face("scoop", [front(0.26, 1), front(0.74, 1), front(0.64, 0.78), front(0.5, 0.74), front(0.36, 0.78)], skin));
      out.push(face("shoulderL", [front(0, 1), front(0.12, 1), front(0.06, 0.84), front(0.02, 0.84)], skin));
      out.push(face("shoulderR", [front(0.88, 1), front(1, 1), front(0.98, 0.84), front(0.94, 0.84)], skin));
      out.push(face("shoulderS", [side(0, 1), side(1, 1), side(1, 0.84), side(0, 0.84)], skin));
      break;
    case "sweater":
      // Ribbed hem and collar, and a knitted zigzag across the chest.
      out.push(band("hem", front, 0, 0.09, tint(shirt, -0.15)));
      out.push(band("hemSide", side, 0, 0.09, tint(shirt, -0.3)));
      out.push(face("collar", [front(0.34, 1), front(0.66, 1), front(0.62, 0.92), front(0.38, 0.92)], tint(shirt, -0.15)));
      out.push(stroke("knit", Array.from({ length: 9 }, (_, i) => front(0.04 + i * 0.115, i % 2 ? 0.52 : 0.62)), detail, 1.1));
      out.push(stroke("knit2", Array.from({ length: 9 }, (_, i) => front(0.04 + i * 0.115, i % 2 ? 0.66 : 0.56)), tint(detail, -0.15), 0.8));
      break;
    case "flannel": {
      // Plaid: crossing darker bands, then a collar and buttons.
      const dark = tint(shirt, -0.35);
      [0.15, 0.45, 0.75].forEach((v) => {
        out.push(band(`plaidF${v}`, front, v, v + 0.1, dark));
        out.push(band(`plaidS${v}`, side, v, v + 0.1, tint(dark, -0.15)));
      });
      [0.2, 0.5, 0.8].forEach((u) =>
        out.push(face(`plaidV${u}`, [front(u, 0), front(u + 0.07, 0), front(u + 0.07, 1), front(u, 1)], dark, { stroke: "none", fillOpacity: 0.55 })),
      );
      out.push(face("flannelCollarL", [front(0.3, 1), front(0.5, 0.9), front(0.4, 0.8)], tint(shirt, -0.2)));
      out.push(face("flannelCollarR", [front(0.7, 1), front(0.5, 0.9), front(0.6, 0.8)], tint(shirt, -0.2)));
      out.push(stroke("flannelPlacket", [front(0.5, 0.9), front(0.5, 0.02)], tint(shirt, -0.45), 0.8));
      break;
    }
    case "hoodie":
      out.push(face("pocket", [front(0.2, 0.05), front(0.8, 0.05), front(0.7, 0.36), front(0.3, 0.36)], tint(shirt, -0.12)));
      out.push(stroke("rim", [front(0.28, 1), front(0.4, 0.93), front(0.5, 0.91), front(0.6, 0.93), front(0.72, 1)], tint(shirt, -0.28), 1.2));
      out.push(stroke("stringL", [front(0.44, 0.94), front(0.42, 0.7)], detail, 0.9));
      out.push(stroke("stringR", [front(0.56, 0.94), front(0.58, 0.7)], detail, 0.9));
      break;
    case "buttonup": {
      const collar = lightness(shirt) > 0.75 ? "#dfe5ec" : tint(shirt, 0.5);
      out.push(face("collarL", [front(0.3, 1), front(0.5, 0.9), front(0.4, 0.8)], collar));
      out.push(face("collarR", [front(0.7, 1), front(0.5, 0.9), front(0.6, 0.8)], collar));
      out.push(stroke("placket", [front(0.5, 0.9), front(0.5, 0.02)], tint(shirt, -0.3), 0.8));
      [0.7, 0.48, 0.26].forEach((v) => {
        const p = iso(front(0.5, v));
        out.push(<circle key={`button${v}`} cx={p.x + 1.2} cy={p.y} r={0.7} fill={detail} />);
      });
      out.push(face("chestPocket", [front(0.62, 0.6), front(0.8, 0.6), front(0.8, 0.74), front(0.62, 0.74)], "none", { stroke: tint(shirt, -0.3), strokeWidth: 0.7 }));
      break;
    }
    case "stripes":
      [[0.1, 0.22], [0.36, 0.48], [0.62, 0.74]].forEach(([v0, v1]) => {
        out.push(band(`stripeF${v0}`, front, v0, v1, detail));
        out.push(band(`stripeS${v0}`, side, v0, v1, tint(detail, -0.15)));
      });
      out.push(face("neck", [front(0.36, 1), front(0.64, 1), front(0.5, 0.9)], skin));
      break;
    case "jersey": {
      out.push(face("vneck", [front(0.33, 1), front(0.67, 1), front(0.5, 0.78)], detail));
      out.push(face("vneckIn", [front(0.39, 1), front(0.61, 1), front(0.5, 0.84)], skin, { stroke: "none" }));
      out.push(band("sideStripe", side, 0.0, 1, tint(shirt, -0.2)));
      // The number sits on the front face: the text's x axis follows the face's slant.
      const at = iso(front(0.5, 0.42));
      out.push(
        <text
          key="number"
          transform={`matrix(${Math.cos(Math.PI / 6)} 0.5 0 1 ${at.x} ${at.y})`}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-plex-mono), monospace"
          fontWeight={700}
          fontSize={8}
          fill={detail}
        >
          10
        </text>,
      );
      break;
    }
    case "jacket": {
      const inner = lightness(shirt) > 0.75 ? "#c9d2de" : "#f3f5f8";
      out.push(face("inner", [front(0.4, 0), front(0.6, 0), front(0.62, 1), front(0.38, 1)], inner));
      out.push(face("lapelL", [front(0.28, 1), front(0.4, 1), front(0.4, 0.72)], tint(shirt, -0.14)));
      out.push(face("lapelR", [front(0.72, 1), front(0.6, 1), front(0.6, 0.72)], tint(shirt, -0.14)));
      out.push(stroke("zip", [front(0.4, 0.7), front(0.4, 0.03)], tint(shirt, -0.3), 0.8));
      out.push(stroke("pocketL", [front(0.14, 0.3), front(0.3, 0.38)], tint(shirt, -0.3), 0.9));
      out.push(stroke("pocketR", [front(0.86, 0.3), front(0.7, 0.38)], tint(shirt, -0.3), 0.9));
      break;
    }
    case "shell": {
      // Two tone: the second colour across the shoulders, a dark drawcord hem, a stand up
      // collar, a full length zip and two vertical hand pocket zips.
      const yoke = yokeOf(shirt);
      const zip = tint(yoke, -0.35);
      out.push(band("yoke", front, 0.6, 1, yoke));
      out.push(band("yokeSide", side, 0.6, 1, tint(yoke, -0.2)));
      out.push(band("shellHem", front, 0, 0.06, tint(shirt, -0.3)));
      out.push(band("shellHemSide", side, 0, 0.06, tint(shirt, -0.45)));
      out.push(face("collar", [front(0.3, 1), front(0.7, 1), front(0.68, 0.9), front(0.32, 0.9)], tint(yoke, -0.12)));
      out.push(stroke("shellZip", [front(0.5, 0.97), front(0.5, 0.04)], zip, 1));
      out.push(face("zipPull", [front(0.47, 0.86), front(0.53, 0.86), front(0.53, 0.8), front(0.47, 0.8)], zip, { stroke: "none" }));
      out.push(stroke("pocketZipL", [front(0.2, 0.44), front(0.22, 0.14)], zip, 0.8));
      out.push(stroke("pocketZipR", [front(0.8, 0.44), front(0.78, 0.14)], zip, 0.8));
      // A small tonal mark on the left chest: two peaks, no brand.
      const mark = tint(yoke, lightness(yoke) > 0.5 ? -0.35 : 0.4);
      out.push(face("markA", [front(0.64, 0.7), front(0.78, 0.7), front(0.71, 0.82)], mark, { stroke: "none" }));
      out.push(face("markB", [front(0.72, 0.7), front(0.84, 0.7), front(0.78, 0.78)], tint(mark, -0.12), { stroke: "none" }));
      break;
    }
  }
  return out;
}

/** The hood bunched behind the neck, drawn after the torso and before the head. */
export function hood(f: Figure, shirt: string): ReactNode[] {
  if (f.top === "hoodie") return [box("hood", [-0.23, 0.23], [-0.28, -0.06], [1.44, 1.64], tint(shirt, -0.08))];
  // A shell's hood is cut bigger, to go over a helmet, in the shoulder colour.
  if (f.top === "shell") return [box("hood", [-0.25, 0.25], [-0.3, -0.05], [1.44, 1.68], yokeOf(shirt))];
  return [];
}

/** One arm and its hand. Tees show the forearm; jerseys carry a stripe on the sleeve. */
export function arm(f: Figure, side: "left" | "right", shirt: string, skin: string): ReactNode[] {
  const x = side === "left" ? frame(f.body).armL : frame(f.body).armR;
  const k = `arm${side}`;
  const hand = box(`${k}hand`, [x[0] + 0.02, x[1] - 0.02], [-0.08, 0.1], [0.76, 0.9], skin);
  if (f.top === "tank") return [box(`${k}skin`, [x[0] + 0.015, x[1] - 0.015], [-0.1, 0.1], [0.9, 1.44], skin), hand];
  if (f.top === "tee") return [box(`${k}skin`, [x[0] + 0.015, x[1] - 0.015], [-0.1, 0.1], [0.9, 1.22], skin), box(k, x, [-0.11, 0.11], [1.22, 1.44], shirt), hand];
  // A shell's sleeves are in its shoulder colour, with dark cuffs.
  if (f.top === "shell") {
    return [box(k, x, [-0.11, 0.11], [0.9, 1.44], yokeOf(shirt)), box(`${k}cuff`, [x[0] - 0.003, x[1] + 0.003], [-0.113, 0.113], [0.9, 0.97], "#3a3f47"), hand];
  }
  const out = [box(k, x, [-0.11, 0.11], [0.9, 1.44], shirt)];
  if (f.top === "jersey") out.push(box(`${k}band`, [x[0] - 0.002, x[1] + 0.002], [-0.112, 0.112], [1.28, 1.33], contrast(shirt)));
  if (f.top === "hoodie" || f.top === "jacket" || f.top === "sweater") out.push(box(`${k}cuff`, [x[0] - 0.003, x[1] + 0.003], [-0.113, 0.113], [0.9, 0.97], tint(shirt, -0.18)));
  out.push(hand);
  return out;
}
