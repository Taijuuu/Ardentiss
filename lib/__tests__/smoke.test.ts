import { describe, it, expect } from "vitest";
import { siteConfig } from "@/lib/siteConfig";

describe("scaffold", () => {
  it("expose le nom de marque via siteConfig", () => {
    expect(siteConfig.name).toBe("Ardentis");
  });
});
