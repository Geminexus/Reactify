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

  it("caminho que não existe no schema não muda nada", () => {
    expect(omitPath(schema, "warehouseId").safeParse({ name: "" }).success).toBe(false);
  });
});
