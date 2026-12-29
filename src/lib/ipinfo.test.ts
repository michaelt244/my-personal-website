import { describe, expect, it } from "vitest";
import { lookupNetwork } from "./ipinfo";

const GOOGLE = {
  ip: "8.8.8.8",
  asn: "AS15169",
  as_name: "Google LLC",
  as_domain: "google.com",
  country_code: "US",
  country: "United States",
};

type Call = { url: string; init?: RequestInit };

/** A stand-in for fetch that records each call and answers with the given response. */
function fakeFetch(respond: () => Response | Promise<Response>) {
  const calls: Call[] = [];
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return respond();
  }) as typeof fetch;
  return { calls, fetchImpl };
}

describe("lookupNetwork", () => {
  it("asks IPinfo Lite with the token and returns the network's owner", async () => {
    const { calls, fetchImpl } = fakeFetch(() => Response.json(GOOGLE));
    expect(await lookupNetwork("8.8.8.8", "test-token", fetchImpl)).toEqual({ name: "Google LLC", domain: "google.com" });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://api.ipinfo.io/lite/8.8.8.8");
    expect(new Headers(calls[0].init?.headers).get("authorization")).toBe("Bearer test-token");
  });
  it("keeps the name when there's no domain", async () => {
    const { fetchImpl } = fakeFetch(() => Response.json({ ...GOOGLE, as_domain: undefined }));
    expect(await lookupNetwork("8.8.8.8", "test-token", fetchImpl)).toEqual({ name: "Google LLC", domain: null });
  });
  it("gives nothing when there's no name", async () => {
    const { fetchImpl } = fakeFetch(() => Response.json({ ip: "8.8.8.8" }));
    expect(await lookupNetwork("8.8.8.8", "test-token", fetchImpl)).toBeNull();
  });
  it("doesn't ask without a token", async () => {
    const { calls, fetchImpl } = fakeFetch(() => Response.json(GOOGLE));
    expect(await lookupNetwork("8.8.8.8", undefined, fetchImpl)).toBeNull();
    expect(calls).toHaveLength(0);
  });
  it("doesn't ask about private or local addresses", async () => {
    const { calls, fetchImpl } = fakeFetch(() => Response.json(GOOGLE));
    for (const ip of ["127.0.0.1", "::1", "10.0.0.5", "192.168.1.2", "172.16.0.1", "unknown", ""]) {
      expect(await lookupNetwork(ip, "test-token", fetchImpl)).toBeNull();
    }
    expect(calls).toHaveLength(0);
  });
  it("gives nothing when IPinfo fails, refuses or answers with junk", async () => {
    const failures = [
      () => Promise.reject(new Error("network down")),
      () => new Response("slow down", { status: 429 }),
      () => new Response("oops", { status: 500 }),
      () => new Response("<html>not json</html>", { status: 200 }),
    ];
    for (const respond of failures) {
      const { fetchImpl } = fakeFetch(respond);
      expect(await lookupNetwork("8.8.8.8", "test-token", fetchImpl)).toBeNull();
    }
  });
});
