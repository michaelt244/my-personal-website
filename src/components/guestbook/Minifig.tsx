import { CLOTHES, type Figure, HAIR_COLORS, SKIN_TONES } from "@/lib/guestbook";
import { iso } from "@/lib/iso";
import { arm, frame, hood, lowerBody, torso } from "./clothes";
import { cylinder } from "./draw";
import { gear } from "./gear";
import { faceShapes, HEAD_R, HEAD_Z, hairBehind, hairBehindHead, hairOnHead } from "./head";

/**
 * A blocky toy figure built from isometric boxes and cylinders, like the rest of the yard.
 * Local world units with the feet at the origin; it faces +y (toward the lower left), so its
 * front shows on the left and its right side on the right. About 2.1 units tall, and its
 * gear can stand up to about 1.3 units to its right.
 */
export function Minifig({ figure }: { figure: Figure }) {
  const skin = SKIN_TONES[figure.skin];
  const hair = HAIR_COLORS[figure.hairColor];
  const shirt = CLOTHES[figure.shirt];
  const pants = CLOTHES[figure.pants];
  const [ax0, ax1] = frame(figure.body).armR;
  const extra = gear(figure, (ax0 + ax1) / 2);

  // Back to front: whatever is farther from the viewer is drawn first.
  return (
    <g>
      {hairBehind(figure, hair)}
      {arm(figure, "left", shirt, skin)}
      {lowerBody(figure, pants, skin)}
      {torso(figure, shirt, skin)}
      {hood(figure, shirt)}
      {arm(figure, "right", shirt, skin)}
      {extra.hand}
      {extra.behindHead}
      {hairBehindHead(figure, hair)}
      {cylinder("neck", [0, 0], [1.5, 1.56], 0.1, skin)}
      {cylinder("head", [0, 0], HEAD_Z, HEAD_R, skin)}
      {faceShapes(figure)}
      {hairOnHead(figure, hair, skin)}
      {extra.head}
      {extra.ground}
    </g>
  );
}

/** How far above the feet the figure reaches, in px at scale 1, for laying out around it. */
export const FIGURE_TOP = iso([0, 0, 2.6]).y;
