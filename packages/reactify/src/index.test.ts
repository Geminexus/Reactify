import { describe, expect, it } from "vitest";

describe("ponto de entrada do pacote", () => {
  it("carrega o ponto de entrada sem erro", async () => {
    await expect(import("./index")).resolves.toBeDefined();
  });
});
