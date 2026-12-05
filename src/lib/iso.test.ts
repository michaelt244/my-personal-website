import { describe, expect, it } from "vitest";
import { along, boxFaces, iso, pathLength, TILE } from "./iso";

describe("iso", () => {
  it("projects the origin to the origin", () => {
    expect(iso([0, 0, 0])).toEqual({ x: 0, y: 0 });
  });

  it("sends +x down-right, +y down-left and +z straight up", () => {
    const px = iso([1, 0]);
    const py = iso([0, 1]);
    const pz = iso([0, 0, 1]);
    expect(px.x).toBeGreaterThan(0);
    expect(px.y).toBeCloseTo(TILE / 2);
    expect(py.x).toBeCloseTo(-px.x);
    expect(py.y).toBeCloseTo(px.y);
    expect(pz.x).toBe(0);
    expect(pz.y).toBeLessThan(0);
  });

  it("builds four-corner faces", () => {
    const f = boxFaces(0, 0, 0, 1, 1, 1);
    for (const face of [f.top, f.left, f.right]) expect(face.split(" ")).toHaveLength(4);
  });
});

describe("along", () => {
  const line: [number, number][] = [[0, 0], [4, 0], [4, 2]];

  it("measures the polyline", () => {
    expect(pathLength(line)).toBe(6);
  });

  it("interpolates by distance and wraps t", () => {
    expect(along(line, 0)).toEqual([0, 0, 0]);
    expect(along(line, 0.5)).toEqual([3, 0, 0]);
    expect(along(line, 5 / 6)[1]).toBeCloseTo(1);
    expect(along(line, 1.5)).toEqual(along(line, 0.5));
    expect(along(line, -0.5)).toEqual(along(line, 0.5));
  });
});
