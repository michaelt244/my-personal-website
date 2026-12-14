import { describe, expect, it } from "vitest";
import { DEFAULT_FIGURE, isKey, MESSAGE_MAX, NAME_MAX, parseEntry, parseFigure, parseOwner, randomFigure, readOwned } from "./guestbook";

describe("parseFigure", () => {
  it("accepts every random figure and rejects unknown parts", () => {
    for (let i = 0; i < 50; i++) expect(parseFigure(randomFigure())).not.toBeNull();
    expect(parseFigure({ ...DEFAULT_FIGURE, hair: "mohawk" })).toBeNull();
    expect(parseFigure(null)).toBeNull();
    expect(parseFigure("figure")).toBeNull();
  });
  it("drops fields it doesn't know", () => {
    expect(parseFigure({ ...DEFAULT_FIGURE, extra: "<script>" })).toEqual(DEFAULT_FIGURE);
  });
});

describe("parseEntry", () => {
  const ok = { name: "Ada", message: "hi there", figure: DEFAULT_FIGURE };
  it("cleans up spacing and control characters", () => {
    const parsed = parseEntry({ ...ok, name: "  Ada \u0007 L ", message: "hello\n\n  plaza" });
    expect(parsed).toEqual({ ok: true, value: { name: "Ada L", message: "hello plaza", figure: DEFAULT_FIGURE } });
  });
  it("needs a name and a message within their limits", () => {
    expect(parseEntry({ ...ok, name: "   " })).toMatchObject({ ok: false, field: "name" });
    expect(parseEntry({ ...ok, name: "a".repeat(NAME_MAX + 1) })).toMatchObject({ ok: false, field: "name" });
    expect(parseEntry({ ...ok, message: "" })).toMatchObject({ ok: false, field: "message" });
    expect(parseEntry({ ...ok, message: "a".repeat(MESSAGE_MAX + 1) })).toMatchObject({ ok: false, field: "message" });
    expect(parseEntry({ ...ok, name: 42 })).toMatchObject({ ok: false, field: "name" });
  });
  it("turns away links", () => {
    for (const message of ["see https://x.co", "go to www.spam.net", "cheap.shop deals", "visit mysite.com/promo", "free-stuff.ru now"]) {
      expect(parseEntry({ ...ok, message })).toMatchObject({ ok: false, field: "message" });
    }
    expect(parseEntry({ ...ok, message: "I love node.js and next.js" })).toMatchObject({ ok: true });
  });
  it("lets engineers name their tools", () => {
    for (const message of ["socket.io is great", "deployed on vercel.app", "my blog is on github.io", "built with deno.dev"]) {
      expect(parseEntry({ ...ok, message })).toMatchObject({ ok: true });
    }
  });
  it("rejects a figure with unknown parts", () => {
    expect(parseEntry({ ...ok, figure: { hair: "x" } })).toMatchObject({ ok: false, field: "figure" });
  });
});

describe("ownership", () => {
  const key = "a".repeat(32);
  it("recognises an edit key and a figure id", () => {
    expect(isKey(key)).toBe(true);
    expect(isKey("short")).toBe(false);
    expect(isKey(42)).toBe(false);
    expect(parseOwner({ id: 7, key })).toEqual({ id: 7, key });
    expect(parseOwner({ id: -1, key })).toBeNull();
    expect(parseOwner({ id: "7", key })).toBeNull();
    expect(parseOwner({ id: 7, key: "nope" })).toBeNull();
  });
  it("reads what this browser kept, ignoring anything malformed", () => {
    expect(readOwned(JSON.stringify({ 7: key, 8: "bad", x: key }), JSON.stringify([3, "4"]))).toEqual({ keys: { 7: key }, ids: [3, 7] });
    expect(readOwned("not json", null)).toEqual({ keys: {}, ids: [] });
    expect(readOwned(null, null)).toEqual({ keys: {}, ids: [] });
  });
});
