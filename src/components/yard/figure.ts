import type { Vec3 } from "@/lib/iso";

/**
 * A jointed person in world units (about 1.7 tall), posed in 3D and then
 * projected like everything else, so they stand, walk and fall in the same
 * isometric space as the boxes around them.
 */
export type Pose = {
  /** Where the feet are. */
  at: Vec3;
  /** Degrees tipped forward about the feet: 0 standing, 90 lying on the floor. */
  angle: number;
  /** Walk-cycle phase in radians; 0 with `walk` unchanged means standing still. */
  walk: number;
  /** Ground direction the person faces, as a unit vector. Default +x. */
  facing?: [number, number];
  cane?: boolean;
  glasses?: boolean;
};

export type Part = "leg" | "arm" | "torso" | "shoe" | "cane";
export type Limb = { part: Part; pts: Vec3[] };
export type Figure = { limbs: Limb[]; head: Vec3; glasses?: [Vec3, Vec3]; caneTip?: [Vec3, Vec3] };

type Local = [f: number, s: number, u: number];

export const HEAD_R = 0.16;

export function figure(p: Pose): Figure {
  const [fx, fy] = p.facing ?? [1, 0];
  const [sx, sy] = [-fy, fx];
  const th = (p.angle * Math.PI) / 180;
  const c = Math.cos(th);
  const s = Math.sin(th);
  // Lying down, the body's own thickness keeps it off the floor.
  const lift = Math.max(0, s) * 0.1;
  const z0 = p.at[2] ?? 0;
  const w = ([f0, side, u0]: Local): Vec3 => {
    const f = f0 * c + u0 * s;
    const u = Math.max(0.03, u0 * c - f0 * s + lift);
    return [p.at[0] + f * fx + side * sx, p.at[1] + f * fy + side * sy, z0 + u];
  };

  const sw = Math.sin(p.walk) * 0.22;
  const leg = (side: number, k: number): Limb => ({
    part: "leg",
    pts: [w([0, side, 0.88]), w([k * 0.5 + 0.05, side, 0.46]), w([k, side, 0.04])],
  });
  const shoe = (side: number, k: number): Limb => ({ part: "shoe", pts: [w([k - 0.02, side, 0.04]), w([k + 0.12, side, 0.04])] });
  const arm = (side: number, k: number): Limb => ({
    part: "arm",
    pts: [w([0, side * 0.19, 1.36]), w([k * 0.5, side * 0.22, 1.06]), w([k, side * 0.24, 0.78])],
  });

  const limbs: Limb[] = [
    leg(0.11, sw),
    leg(-0.11, -sw),
    shoe(0.11, sw),
    shoe(-0.11, -sw),
    { part: "torso", pts: [w([0, 0, 0.9]), w([0, 0, 1.36])] },
    arm(1, -sw * 0.8),
  ];

  let caneTip: Figure["caneTip"];
  if (p.cane) {
    // The cane hand stays forward; the tip sweeps a little with each step.
    const hand = w([0.3, -0.24, 0.86]);
    const tipF = 0.95 + Math.sin(p.walk * 0.5) * 0.08;
    const tip = w([tipF, -0.36, 0.03]);
    const neck = w([tipF - 0.16, -0.34, 0.15]);
    limbs.push({ part: "arm", pts: [w([0, -0.19, 1.36]), w([0.14, -0.22, 1.08]), hand] });
    limbs.push({ part: "cane", pts: [hand, neck] });
    caneTip = [neck, tip];
  } else {
    limbs.push(arm(-1, sw * 0.8));
  }

  const head = w([0.02, 0, 1.56]);
  const glasses: Figure["glasses"] = p.glasses ? [w([0.15, 0.1, 1.58]), w([0.15, -0.1, 1.58])] : undefined;
  return { limbs, head, glasses, caneTip };
}

/** Painter's depth of a point: larger is nearer the viewer. */
export const nearness = ([x, y, z = 0]: Vec3) => x + y + z * 0.01;
