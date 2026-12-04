import { describe, expect, it } from "vitest";
import { z } from "zod";

import { isOptionalPath } from "./schema-paths";

const schema = z.object({
  nome: z.string(),
  apelido: z.string().optional(),
  endereco: z.object({ cep: z.string().default("") }),
  itens: z.array(z.object({ qtd: z.number() })),
});

describe("isOptionalPath", () => {
  it("diz se o campo é opcional no schema, descendo por objeto e por item de array", () => {
    expect(isOptionalPath(schema, "nome")).toBe(false);
    expect(isOptionalPath(schema, "apelido")).toBe(true);
    expect(isOptionalPath(schema, "endereco.cep")).toBe(true);
    expect(isOptionalPath(schema, "itens.0.qtd")).toBe(false);
  });

  it("devolve undefined para caminho que não existe", () => {
    expect(isOptionalPath(schema, "nada")).toBeUndefined();
    expect(isOptionalPath(schema, "endereco.rua")).toBeUndefined();
    expect(isOptionalPath(schema, "itens.0.nada")).toBeUndefined();
  });

  it("atravessa optional e nullable até o objeto", () => {
    const wrapped = z.object({
      contato: z.object({ email: z.string() }).optional(),
      entrega: z.object({ prazo: z.number() }).nullable(),
    });
    expect(isOptionalPath(wrapped, "contato.email")).toBe(false);
    expect(isOptionalPath(wrapped, "entrega.prazo")).toBe(false);
  });
});
