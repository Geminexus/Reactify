import { describe, expect, it } from "vitest";

describe("@geminexus/reactify", () => {
  it("carrega o ponto de entrada sem erro", async () => {
    await expect(import("./index")).resolves.toBeDefined();
  });
});
