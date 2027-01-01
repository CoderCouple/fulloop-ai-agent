import { describe, expect, it } from "vitest";
import { keyNudge } from "@/features/settings/ConnectProviderNudge";

describe("keyNudge", () => {
  it("says nothing when a provider is usable without a limit", () => {
    expect(keyNudge([{ configured: true, source: "user" }])).toBe("none");
    expect(keyNudge([{ configured: true, source: "server", freeSessionsLeft: null }])).toBe("none");
    expect(keyNudge([{ configured: true, source: "local" }, { configured: true, source: "server", freeSessionsLeft: 1 }])).toBe("none");
  });

  it("offers the free interview, then asks for a key once it's used", () => {
    expect(keyNudge([{ configured: true, source: "server", freeSessionsLeft: 1 }])).toBe("trial");
    expect(keyNudge([{ configured: false, source: "server", freeSessionsLeft: 0 }])).toBe("trial-used");
  });

  it("asks for a key when nothing is configured", () => {
    expect(keyNudge([{ configured: false, source: null }])).toBe("connect");
    expect(keyNudge([])).toBe("connect");
  });
});
