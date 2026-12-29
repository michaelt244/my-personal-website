import { describe, expect, it } from "vitest";
import { rateKey } from "./request";

describe("rateKey", () => {
  it("keeps an IPv4 address as it is", () => {
    expect(rateKey("203.0.113.7")).toBe("203.0.113.7");
  });
  it("groups an IPv6 address by its /64 network, which one person or household gets", () => {
    expect(rateKey("2001:db8:1:2:3:4:5:6")).toBe(rateKey("2001:db8:1:2:ffff::1"));
    expect(rateKey("2001:DB8:0001:0002::")).toBe(rateKey("2001:db8:1:2::9"));
    expect(rateKey("2001:db8:1:3::1")).not.toBe(rateKey("2001:db8:1:2::1"));
  });
  it("treats an IPv4 address written as IPv6 as the IPv4 address", () => {
    expect(rateKey("::ffff:203.0.113.7")).toBe("203.0.113.7");
  });
  it("leaves anything that isn't an address alone", () => {
    expect(rateKey("unknown")).toBe("unknown");
  });
});
