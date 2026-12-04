import { describe, expect, it } from "vitest";
import { z } from "zod";

import { omitPath } from "./omit-path";

const schema = z.object({
  name: z.string().min(1),
  deliveryPolicy: z
    .object({ deadlineDays: z.number().min(1), maxAttempts: z.number().default(3) })
    .optional(),
});

describe("omitPath", () => {
  it("tira a folha aninhada e mantém o resto do pai, com default e optional", () => {
    const without = omitPath(schema, "deliveryPolicy.deadlineDays");

    expect(without.parse({ name: "Entrega expressa", deliveryPolicy: {} })).toEqual({
      name: "Entrega expressa",
      deliveryPolicy: { maxAttempts: 3 },
    });
    expect(without.parse({ name: "Entrega expressa" })).toEqual({ name: "Entrega expressa" });
    expect(without.safeParse({ name: "", deliveryPolicy: {} }).success).toBe(false);
  });

  it("objeto com refinement perde a chave e mantém a regra", () => {
    const refined = z
      .object({
        name: z.string(),
        billing: z
          .object({ document: z.string().min(11), confirm: z.string(), note: z.string() })
          .refine((value) => value.document === value.confirm, { path: ["confirm"] }),
      })
      .refine((value) => value.name !== "", { path: ["name"] });

    const without = omitPath(refined, "billing.note");

    expect(
      without.safeParse({
        name: "Ana",
        billing: { document: "52998224725", confirm: "52998224725" },
      }).success,
    ).toBe(true);
    expect(
      without.safeParse({ name: "Ana", billing: { document: "52998224725", confirm: "1" } })
        .success,
    ).toBe(false);
    expect(
      without.safeParse({ name: "", billing: { document: "52998224725", confirm: "52998224725" } })
        .success,
    ).toBe(false);
  });

  it("caminho que não existe no schema não muda nada", () => {
    expect(omitPath(schema, "warehouseId").safeParse({ name: "" }).success).toBe(false);
  });
});
