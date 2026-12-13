/**
 * `kick`: a soccer ball leaves the prompt, arcs up, bounces off the bottom and sides of the
 * screen, and fades once it settles. Drawn above the page, never in the way of the pointer.
 */

const SIZE = 30;
const GRAVITY = 2600; // px/s²
const BOUNCE = 0.62;
const ROLL = 0.985; // speed kept per frame while rolling on the floor
const LIFETIME = 5000;

const BALL = `<svg viewBox="-16 -16 32 32" width="${SIZE}" height="${SIZE}" aria-hidden="true">
  <circle r="14.5" fill="#F4F1EA" stroke="#0E1729" stroke-width="1.6"/>
  <path d="M0 -5.2 L4.9 -1.6 L3 4.2 L-3 4.2 L-4.9 -1.6 Z" fill="#0E1729"/>
  <path d="M0 -5.2 V-11 M4.9 -1.6 L10.5 -3.4 M3 4.2 L6.5 9 M-3 4.2 L-6.5 9 M-4.9 -1.6 L-10.5 -3.4" stroke="#0E1729" stroke-width="1.4"/>
  <path d="M-3.2 -14.1 L3.2 -14.1 L0 -11 Z M13.4 -4.4 L11.4 1.7 L10.5 -3.4 Z M9.3 11 L3.6 13.9 L6.5 9 Z M-9.3 11 L-3.6 13.9 L-6.5 9 Z M-13.4 -4.4 L-11.4 1.7 L-10.5 -3.4 Z" fill="#0E1729"/>
</svg>`;

export function kickBall(from: DOMRect) {
  const ball = document.createElement("div");
  ball.innerHTML = BALL;
  Object.assign(ball.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: `${SIZE}px`,
    height: `${SIZE}px`,
    pointerEvents: "none",
    zIndex: "80",
    willChange: "transform",
  });
  document.body.appendChild(ball);

  let x = from.left + 8;
  let y = from.top + from.height / 2 - SIZE / 2;
  let vx = 520 + Math.random() * 220;
  let vy = -950 - Math.random() * 150;
  let spin = 0;
  let last = performance.now();
  const start = last;

  const frame = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    const floor = window.innerHeight - SIZE;
    const wall = window.innerWidth - SIZE;
    vy += GRAVITY * dt;
    x += vx * dt;
    y += vy * dt;
    if (y > floor) {
      y = floor;
      vy = Math.abs(vy) < 120 ? 0 : -vy * BOUNCE;
      vx *= ROLL;
    }
    if (x > wall || x < 0) {
      x = Math.max(0, Math.min(wall, x));
      vx = -vx * BOUNCE;
    }
    // A ball rolls as far as it travels: distance over radius, in degrees.
    spin += ((vx * dt) / (SIZE / 2)) * (180 / Math.PI);
    ball.style.transform = `translate(${x}px, ${y}px) rotate(${spin}deg)`;

    const settled = y === floor && Math.abs(vx) < 30;
    if (settled || now - start > LIFETIME) {
      ball.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).finished.then(() => ball.remove());
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
