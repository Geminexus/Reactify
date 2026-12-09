import { describe, expect, it } from "vitest";
import { z } from "zod";

import { createKitErrorMap } from "./error-map";
import { defaultMessages } from "./messages";
import { enUSMessages } from "./messages/en-US";
import { rules } from "./rules";

const pt = createKitErrorMap(defaultMessages, "pt-BR");
const en = createKitErrorMap(enUSMessages, "en-US");

describe("createKitErrorMap", () => {
  it("regra do kit usa a mensagem do kit", () => {
    const first = (schema: z.ZodType, value: string) =>
      schema.safeParse(value, { error: pt }).error?.issues[0]?.message;

    expect(first(rules.cpf(), "52998224724")).toBe("Digite um CPF válido.");
    expect(first(rules.cnpj(), "11222333000180")).toBe("Digite um CNPJ válido.");
    expect(first(rules.phone(), "11812345678")).toBe("Digite um telefone válido.");
    expect(first(rules.cep(), "00000000")).toBe("Digite um CEP válido.");
  });

  it("mensagem segue o locale do mapa", () => {
    const result = rules.cpf().safeParse("52998224724", { error: en });
    expect(result.error?.issues[0]?.message).toBe("Enter a valid CPF.");
  });

  it("message explícita vence o mapa", () => {
    const result = rules
      .cpf({ message: "CPF do titular inválido." })
      .safeParse("52998224724", { error: en });
    expect(result.error?.issues[0]?.message).toBe("CPF do titular inválido.");
  });

  it("e-mail do Zod", () => {
    expect(z.email().safeParse("compras@", { error: pt }).error?.issues[0]?.message).toBe(
      "Digite um e-mail válido.",
    );
    expect(z.email().safeParse("compras@", { error: en }).error?.issues[0]?.message).toBe(
      "Enter a valid email address.",
    );
  });

  it("o que o mapa não trata cai no Zod do idioma das mensagens", () => {
    const regex = z.string().regex(/x/);
    expect(regex.safeParse("a", { error: en }).error?.issues[0]?.message).toMatch(
      /^Invalid string/,
    );
    expect(regex.safeParse("a", { error: pt }).error?.issues[0]?.message).not.toMatch(
      /^Invalid string/,
    );
  });

  it("o que já traduzia continua", () => {
    const result = z.string().min(3).safeParse("ab", { error: pt });
    expect(result.error?.issues[0]?.message).toBe("Use ao menos 3 caracteres.");
  });

  it("o limite de 1 usa o singular", () => {
    const text = (schema: z.ZodType, value: unknown, map = pt) =>
      schema.safeParse(value, { error: map }).error?.issues[0]?.message;

    expect(text(z.string().max(1), "ab")).toBe("Use no máximo 1 caractere.");
    expect(text(z.array(z.string()).max(1), ["a", "b"])).toBe("Escolha no máximo 1 opção.");
    expect(text(z.string().max(1), "ab", en)).toBe("Use at most 1 character.");
    expect(text(z.array(z.string()).max(1), ["a", "b"], en)).toBe("Choose at most 1 option.");
    expect(text(z.string().max(2), "abc")).toBe("Use no máximo 2 caracteres.");
  });
});
