import { describe, it, expect } from "vitest";
import { slug } from "@/lib/slug";

describe("slug", () => {
  it("normalise accents, espaces et casse", () => {
    expect(slug("Politique de Sécurité des SI (PSSI)")).toBe("politique-de-securite-des-si-pssi");
  });
  it("évite les tirets en double et en bordure", () => {
    expect(slug("  A — B  ")).toBe("a-b");
  });
});
