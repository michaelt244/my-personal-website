/**
 * The guestbook: visitors build a little blocky figure and leave a short message, and
 * everyone's figures stand together in a park. These are the rules both the page and the
 * API follow, so what the form allows is exactly what the server accepts.
 */

export const NAME_MAX = 20;
export const MESSAGE_MAX = 120;

export const BODIES = ["boy", "girl"] as const;
export const HAIR_STYLES = ["short", "buzz", "curly", "spiky", "long", "ponytail", "bun", "bald"] as const;
export const FACES = ["smile", "grin", "glasses", "cool", "surprised", "wink"] as const;
export const TOPS = ["tee", "tank", "hoodie", "sweater", "buttonup", "flannel", "stripes", "jersey", "jacket", "shell"] as const;
export const BOTTOMS = ["pants", "jeans", "cargo", "joggers", "shorts", "skirt"] as const;
/** Things to hold, or to have standing beside you. Brand nods are drawn without logos. */
export const ITEMS = ["none", "macbook", "windows", "gpu", "coffee", "rod", "ball", "headphones", "claude", "openai", "bob", "zoox"] as const;

export const HAIR_COLORS = {
  black: "#2a211c",
  brown: "#6b4226",
  auburn: "#8d3b1f",
  blonde: "#e0b45a",
  platinum: "#e9e2cf",
  red: "#c4502b",
  grey: "#aab2bd",
  teal: "#5cc8b8",
  pink: "#e889b5",
} as const;

export const SKIN_TONES = {
  tone1: "#f6d8c2",
  tone2: "#ebbd99",
  tone3: "#d29c74",
  tone4: "#a8714c",
  tone5: "#7b4c30",
  tone6: "#4f3223",
} as const;

/** Shirts and pants come from the site's own palette, so every figure fits the page. */
export const CLOTHES = {
  navy: "#2b3d66",
  teal: "#5cc8b8",
  orange: "#e8693f",
  yellow: "#e8b13f",
  white: "#f3f5f8",
  grey: "#9aa7b8",
  red: "#c8443a",
  green: "#3f8f5a",
  moss: "#a3a33c",
  purple: "#7a5cc8",
  pink: "#e889b5",
  denim: "#4a6fa5",
  khaki: "#c8b48a",
  black: "#2a2e38",
} as const;

export type Body = (typeof BODIES)[number];
export type HairStyle = (typeof HAIR_STYLES)[number];
export type Face = (typeof FACES)[number];
export type Top = (typeof TOPS)[number];
export type Bottom = (typeof BOTTOMS)[number];
export type Item = (typeof ITEMS)[number];
export type HairColor = keyof typeof HAIR_COLORS;
export type SkinTone = keyof typeof SKIN_TONES;
export type Cloth = keyof typeof CLOTHES;

export type Figure = {
  body: Body;
  hair: HairStyle;
  hairColor: HairColor;
  skin: SkinTone;
  face: Face;
  top: Top;
  shirt: Cloth;
  bottom: Bottom;
  pants: Cloth;
  item: Item;
};

export type Entry = { id: number; name: string; message: string; figure: Figure; createdAt: string };

/** What the form shows for each choice. */
export const LABELS: Record<Body | HairStyle | Face | Top | Bottom | Item, string> = {
  boy: "Boy",
  girl: "Girl",
  short: "Short",
  buzz: "Buzz",
  curly: "Curly",
  spiky: "Spiky",
  long: "Long",
  ponytail: "Ponytail",
  bun: "Bun",
  bald: "Bald",
  smile: "Smile",
  grin: "Grin",
  glasses: "Glasses",
  cool: "Shades",
  surprised: "Surprised",
  wink: "Wink",
  tee: "Tee",
  tank: "Tank top",
  hoodie: "Hoodie",
  sweater: "Sweater",
  buttonup: "Button up",
  flannel: "Flannel",
  stripes: "Stripes",
  jersey: "Jersey",
  jacket: "Jacket",
  shell: "Shell jacket",
  pants: "Pants",
  jeans: "Jeans",
  cargo: "Cargo",
  joggers: "Joggers",
  shorts: "Shorts",
  skirt: "Skirt",
  none: "Nothing",
  macbook: "MacBook",
  windows: "Windows laptop",
  gpu: "NVIDIA GPU",
  coffee: "Coffee",
  rod: "Fishing rod",
  ball: "Soccer ball",
  headphones: "Headphones",
  claude: "Claude pet",
  openai: "OpenAI pet",
  bob: "IBM Bob",
  zoox: "Zoox robotaxi",
};

export const DEFAULT_FIGURE: Figure = {
  body: "boy",
  hair: "short",
  hairColor: "brown",
  skin: "tone2",
  face: "smile",
  top: "hoodie",
  shirt: "teal",
  bottom: "jeans",
  pants: "denim",
  item: "none",
};

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
const pick = <T>(list: readonly T[], random: () => number) => list[Math.floor(random() * list.length)];

export function randomFigure(random: () => number = Math.random): Figure {
  return {
    body: pick(BODIES, random),
    hair: pick(HAIR_STYLES, random),
    hairColor: pick(keys(HAIR_COLORS), random),
    skin: pick(keys(SKIN_TONES), random),
    face: pick(FACES, random),
    top: pick(TOPS, random),
    shirt: pick(keys(CLOTHES), random),
    bottom: pick(BOTTOMS, random),
    pants: pick(keys(CLOTHES), random),
    item: pick(ITEMS, random),
  };
}

const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

/** A figure from untrusted input, or null if any part isn't one of the choices. */
export function parseFigure(input: unknown): Figure | null {
  if (!input || typeof input !== "object") return null;
  const f = input as Record<string, unknown>;
  if (
    oneOf(BODIES, f.body) &&
    oneOf(HAIR_STYLES, f.hair) &&
    oneOf(keys(HAIR_COLORS), f.hairColor) &&
    oneOf(keys(SKIN_TONES), f.skin) &&
    oneOf(FACES, f.face) &&
    oneOf(TOPS, f.top) &&
    oneOf(keys(CLOTHES), f.shirt) &&
    oneOf(BOTTOMS, f.bottom) &&
    oneOf(keys(CLOTHES), f.pants) &&
    oneOf(ITEMS, f.item)
  ) {
    return {
      body: f.body,
      hair: f.hair,
      hairColor: f.hairColor,
      skin: f.skin,
      face: f.face,
      top: f.top,
      shirt: f.shirt,
      bottom: f.bottom,
      pants: f.pants,
      item: f.item,
    };
  }
  return null;
}

/** Text as it is stored: control characters removed, runs of spaces and newlines made one space. */
export function cleanText(text: string) {
  return text
    .normalize("NFC")
    .replace(/\p{Cc}/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The guestbook is for saying hi, not for advertising. Messages are plain text, never links,
 * but anything that reads as one is still turned away: an address with http or www, a domain
 * followed by a path, or a domain on an ending spammers favour. Bare names engineers use for
 * their tools (socket.io, vercel.app, github.io) are fine.
 */
const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.[a-z]{2,}\/\S|\b[a-z0-9-]+\.(ru|cn|shop|site|link|ly|top|click|xyz|biz|info|online|store|buzz|win|loan)\b)/i;

export type Field = "name" | "message" | "figure";
export type Parsed =
  | { ok: true; value: { name: string; message: string; figure: Figure } }
  | { ok: false; field: Field; error: string };

/** A new entry from untrusted input, checked the same way in the form and on the server. */
export function parseEntry(input: { name?: unknown; message?: unknown; figure?: unknown }): Parsed {
  const name = typeof input.name === "string" ? cleanText(input.name) : "";
  const message = typeof input.message === "string" ? cleanText(input.message) : "";
  const figure = parseFigure(input.figure);
  if (!name) return { ok: false, field: "name", error: "Add a name, even a made up one." };
  if ([...name].length > NAME_MAX) return { ok: false, field: "name", error: `Names fit in ${NAME_MAX} characters.` };
  if (LINK.test(name)) return { ok: false, field: "name", error: "No links in names, please." };
  if (!message) return { ok: false, field: "message", error: "Say something, even just hi." };
  if ([...message].length > MESSAGE_MAX) return { ok: false, field: "message", error: `Messages fit in ${MESSAGE_MAX} characters.` };
  if (LINK.test(message)) return { ok: false, field: "message", error: "No links in messages, please." };
  if (!figure) return { ok: false, field: "figure", error: "That figure has a part we don't know." };
  return { ok: true, value: { name, message, figure } };
}

/**
 * Owning a figure. Posting hands the browser a secret edit key (the server keeps only its
 * hash); showing it again is what lets that browser change or remove the figure later.
 */
const KEY = /^[A-Za-z0-9_-]{32}$/;
export const isKey = (key: unknown): key is string => typeof key === "string" && KEY.test(key);

export type Owner = { id: number; key: string };
export function parseOwner(input: { id?: unknown; key?: unknown }): Owner | null {
  const { id, key } = input;
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0 && isKey(key) ? { id, key } : null;
}

/**
 * What this browser kept: edit keys by figure id, and the ids of every figure it posted,
 * including ones from before keys existed (`legacy`), which can be marked "(you)" but not edited.
 */
export function readOwned(stored: string | null, legacy: string | null): { keys: Record<number, string>; ids: number[] } {
  const keys: Record<number, string> = {};
  const ids = new Set<number>();
  try {
    const raw = JSON.parse(stored ?? "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [id, key] of Object.entries(raw)) {
        const owner = parseOwner({ id: Number(id), key });
        if (owner) keys[owner.id] = owner.key;
      }
    }
  } catch {
    // Nothing usable stored: this browser owns nothing it can edit.
  }
  try {
    const raw = JSON.parse(legacy ?? "[]");
    if (Array.isArray(raw)) for (const id of raw) if (Number.isSafeInteger(id) && id > 0) ids.add(id);
  } catch {
    // As above.
  }
  for (const id of Object.keys(keys)) ids.add(Number(id));
  return { keys, ids: [...ids].sort((a, b) => a - b) };
}
