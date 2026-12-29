/**
 * Visit tracking helpers shared by the page's beacon, the /api/visit route and the /stats page.
 * Nothing here touches Node or the database, so the browser can import it too.
 */

export type VisitEvent = "resume" | "linkedin" | "github" | "email";
export type NetworkKind = "company" | "isp" | "cloud" | "unknown";
/** Who owns the visitor's network, as IPinfo names it. */
export type Network = { name: string; domain: string | null };
export type ViewBeacon = { kind: "view"; id: string; path: string; referrer: string | null; tag: string | null };
export type EventBeacon = { kind: "event"; id: string; event: VisitEvent };
export type Beacon = ViewBeacon | EventBeacon;

const EVENTS: readonly VisitEvent[] = ["resume", "linkedin", "github", "email"];
const ID = /^[A-Za-z0-9-]{8,64}$/;
const PATH_MAX = 200;
const REFERRER_MAX = 500;
const TAG_MAX = 40;

const isEvent = (value: unknown): value is VisitEvent => EVENTS.includes(value as VisitEvent);
const optionalString = (value: unknown) => (typeof value === "string" && value !== "" ? value : null);

/** Reads what the page's beacon sent, or null when it isn't something the page would send. */
export function parseBeacon(body: unknown): Beacon | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const { kind, id, path, referrer, tag, event } = body as Record<string, unknown>;
  if (typeof id !== "string" || !ID.test(id)) return null;
  if (kind === "event") return isEvent(event) ? { kind, id, event } : null;
  if (kind !== "view") return null;
  if (typeof path !== "string" || !path.startsWith("/") || path.length > PATH_MAX) return null;
  if (referrer != null && (typeof referrer !== "string" || referrer.length > REFERRER_MAX)) return null;
  return { kind, id, path, referrer: optionalString(referrer), tag: cleanTag(typeof tag === "string" ? tag : null) };
}

/** `?r=` tags become short lowercase slugs: "Stripe Inc" is "stripe-inc". */
export function cleanTag(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, TAG_MAX)
    .replace(/-+$/, "");
  return slug || null;
}

/** The site that sent the visitor, without "www.", or null for direct visits and the site's own pages. */
export function referrerHost(referrer: string | null, ownHost: string): string | null {
  if (!referrer) return null;
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
  host = host.replace(/^www\./, "");
  if (!host || host === ownHost.replace(/^www\./, "")) return null;
  return host;
}

/** Home and mobile internet providers: a visit from one of these says nothing about an employer. */
const ISP_DOMAINS = [
  "comcast.com", "comcast.net", "att.com", "att.net", "sbcglobal.net", "verizon.com", "verizon.net", "t-mobile.com",
  "charter.com", "spectrum.com", "cox.com", "cox.net", "frontier.com", "centurylink.com", "lumen.com", "sonic.net",
  "astound.com", "rcn.com", "wavebroadband.com", "optimum.net", "alticeusa.com", "mediacom.com", "windstream.com",
  "googlefiber.net", "starlink.com", "spacex.com", "rogers.com", "bell.ca", "telus.com", "shaw.ca", "vodafone.com",
  "bt.com", "sky.com", "virginmedia.com", "telekom.de", "orange.com", "jio.com", "airtel.in", "uscellular.com",
  "cricketwireless.com",
];
/** Clouds, proxies and VPNs: the visitor is behind someone else's network. */
const CLOUD_DOMAINS = [
  "zscaler.com", "cloudflare.com", "digitalocean.com", "linode.com", "akamai.com", "ovh.com", "ovhcloud.com",
  "hetzner.com", "vultr.com", "choopa.com", "m247.com", "datacamp.co.uk", "proton.me", "nordvpn.com", "tefincom.net",
  "oracle.com", "scaleway.com", "leaseweb.com", "contabo.com", "fastly.com",
];
// Used only when IPinfo gives a name but no domain.
const ISP_WORDS = /comcast|at&t|verizon|t-mobile|charter|spectrum|\bcox\b|frontier|centurylink|lumen|sonic|astound|optimum|mediacom|windstream|starlink|rogers|telus|vodafone|virgin media|telekom|cellular|wireless|broadband|cable|telecom/i;
const CLOUD_WORDS = /zscaler|cloudflare|digitalocean|linode|akamai|\bovh|hetzner|vultr|choopa|m247|datacamp|proton|nordvpn|tefincom|oracle|scaleway|leaseweb|contabo|fastly|\bvpn\b|hosting/i;

const onDomain = (domain: string, list: string[]) => list.some((entry) => domain === entry || domain.endsWith(`.${entry}`));

/**
 * Sorts a network into a company, a home or mobile provider, or a cloud or VPN. Anything not on
 * the provider lists counts as a possible company. Amazon, Google and Microsoft count as
 * companies on purpose: their offices share those networks.
 */
export function classifyNetwork(network: Network | null): NetworkKind {
  if (!network) return "unknown";
  const domain = network.domain?.toLowerCase();
  if (domain) {
    if (onDomain(domain, ISP_DOMAINS)) return "isp";
    if (onDomain(domain, CLOUD_DOMAINS)) return "cloud";
    return "company";
  }
  if (CLOUD_WORDS.test(network.name)) return "cloud";
  if (ISP_WORDS.test(network.name)) return "isp";
  return "company";
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|curl|wget|python|node-fetch|axios|go-http|java\//i;

/** Crawlers, link previewers and scripts. A request with no user agent counts as one. */
export function isBot(userAgent: string | null): boolean {
  return !userAgent || BOT.test(userAgent);
}

export function deviceOf(userAgent: string | null): "mobile" | "desktop" {
  return userAgent && /Mobi|Android|iPhone|iPad/i.test(userAgent) ? "mobile" : "desktop";
}

/** The click worth counting behind a link, if any: the resume, LinkedIn, GitHub or email. */
export function eventFor(href: string, base: string): VisitEvent | null {
  let url: URL;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  if (url.protocol === "mailto:") return "email";
  const host = url.hostname.replace(/^www\./, "");
  if (host === "mail.google.com") return "email";
  if (host === "linkedin.com" || host.endsWith(".linkedin.com")) return "linkedin";
  if (host === "github.com") return "github";
  if (url.origin === new URL(base).origin && url.pathname.endsWith("/resume.pdf")) return "resume";
  return null;
}

export function formatPlace(city: string | null, region: string | null, country: string | null): string {
  return [city, region, country].filter(Boolean).join(", ") || "Unknown";
}

export function formatSource(tag: string | null, referrerHost: string | null): string {
  return tag ? `?r=${tag}` : (referrerHost ?? "Direct");
}

/** True when the cookie string carries `notrack=1`, which signing in to /stats sets in Michael's browser. */
export function optedOut(cookie: string | null): boolean {
  return /(?:^|;\s*)notrack=1(?:;|$)/.test(cookie ?? "");
}

/** The page view beacon for this page: where it is, who sent the visitor, and any `?r=` tag. */
export function viewPayload(id: string, location: { pathname: string; search: string }, referrer: string) {
  return {
    kind: "view" as const,
    id,
    path: location.pathname,
    referrer: referrer || null,
    tag: new URLSearchParams(location.search).get("r"),
  };
}

/** Whether Vercel Analytics should count this page view: not from Michael's browser, not /stats. */
export function keepAnalyticsEvent(url: string, cookie: string): boolean {
  if (optedOut(cookie)) return false;
  try {
    const { pathname } = new URL(url);
    return pathname !== "/stats" && !pathname.startsWith("/stats/");
  } catch {
    return true;
  }
}
