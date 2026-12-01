import { describe, expect, it } from "vitest";
import { z } from "zod";

import { omitPath } from "./omit-path";

const schema = z.object({
  name: z.string().min(1),
  executionPolicy: z
    .object({ timeoutMs: z.number().min(1000), maxIterations: z.number().default(10) })
    .optional(),
});

describe("omitPath", () => {
  it("tira a folha aninhada e mantém o resto do pai, com default e optional", () => {
    const without = omitPath(schema, "executionPolicy.timeoutMs");

    expect(without.parse({ name: "Triagem", executionPolicy: {} })).toEqual({
      name: "Triagem",
      executionPolicy: { maxIterations: 10 },
    });
    expect(without.parse({ name: "Triagem" })).toEqual({ name: "Triagem" });
    expect(without.safeParse({ name: "", executionPolicy: {} }).success).toBe(false);
  });

  it("caminho que não existe no schema não muda nada", () => {
    expect(omitPath(schema, "credentialId").safeParse({ name: "" }).success).toBe(false);
  });
});
