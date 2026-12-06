import { describe, expect, it } from "vitest";
import { CAPTURES, CURB_X, captionAt, screenTime, storyTime, carY, catchWorld, fallAngle, sightlineWorld, walkerX, worlds } from "./worlds";

const times = (length: number) => Array.from({ length: Math.ceil(length / 0.05) }, (_, i) => i * 0.05);

describe("worlds", () => {
  it("keeps captions in order and inside the loop", () => {
    for (const w of Object.values(worlds)) {
      const ats = w.captions.map((c) => c.at);
      expect(ats[0]).toBe(0);
      expect([...ats].sort((a, b) => a - b)).toEqual(ats);
      expect(Math.max(...ats)).toBeLessThan(w.length);
      expect(w.still).toBeGreaterThan(0);
      expect(w.still).toBeLessThan(w.length);
    }
  });

  it("keeps every caption on screen long enough to read", () => {
    for (const w of Object.values(worlds)) {
      const p = w.pace;
      expect(p[0]).toEqual([0, 0]);
      expect(p[p.length - 1][1]).toBe(w.length);
      for (let i = 1; i < p.length; i++) {
        expect(p[i][0]).toBeGreaterThan(p[i - 1][0]);
        expect(p[i][1]).toBeGreaterThan(p[i - 1][1]);
      }
      const ends = [...w.captions.slice(1).map((c) => c.at), w.length];
      w.captions.forEach((c, i) => {
        const words = c.text.split(/\s+/).length;
        const onScreen = screenTime(w, ends[i]) - screenTime(w, c.at);
        // About 4 words a second, and never under 4 s.
        expect(onScreen, c.text).toBeGreaterThanOrEqual(Math.max(4, words / 4));
      });
      expect(storyTime(w, screenTime(w, 5))).toBeCloseTo(5, 5);
    }
  });

  it("picks the caption current at a time", () => {
    expect(captionAt(sightlineWorld, 0)).toBe(0);
    expect(captionAt(sightlineWorld, 2.6)).toBe(1);
    expect(captionAt(sightlineWorld, 11.9)).toBe(sightlineWorld.captions.length - 1);
  });
});

describe("SightLine world", () => {
  it("never puts the walker in the street while the car is on the crossing", () => {
    for (const t of times(sightlineWorld.length)) {
      const nose = carY(t);
      const onCrossing = nose < 4.6 && nose + 2.2 > 3.4;
      if (onCrossing) expect(walkerX(t), `t=${t.toFixed(2)}`).toBeLessThan(CURB_X);
    }
  });

  it("speaks the warning before the walker reaches the curb", () => {
    const firstBubble = times(sightlineWorld.length).find((t) => sightlineWorld.frame(t).bubble);
    const reachesStop = times(sightlineWorld.length).find((t) => walkerX(t) >= 6.3);
    expect(firstBubble).toBeDefined();
    expect(firstBubble!).toBeLessThanOrEqual(reachesStop!);
  });

  it("sends a pulse out from the glasses on each capture, orange once a hazard is seen", () => {
    const scanAt = (t: number) => sightlineWorld.frame(t).props!.find((p) => p.id === "scan")!;
    for (const c of CAPTURES) {
      expect(scanAt(c + 0.3).polys.length).toBeGreaterThan(scanAt(c - 0.2).polys.length);
    }
    expect(scanAt(1).polys[0].fill).toBe("var(--signal)");
    expect(scanAt(3.9).polys[0].fill).toBe("var(--alert)");
  });

  it("shows the warning in the reduced-motion still", () => {
    expect(sightlineWorld.frame(sightlineWorld.still).bubble).toBe("Car ahead. Stop.");
  });
});

describe("Catch world", () => {
  it("only sends the alert once the person is lying still", () => {
    const firstPacket = times(catchWorld.length).find((t) => catchWorld.frame(t).packets.length > 0)!;
    expect(fallAngle(firstPacket)).toBe(90);
    expect(catchWorld.frame(firstPacket).chips?.every((c) => c.on)).toBe(true);
  });

  it("shows the ringing phone in the reduced-motion still", () => {
    const f = catchWorld.frame(catchWorld.still);
    expect(f.ring).toBeDefined();
    expect(f.card?.title).toBe("Fall detected");
  });
});
