import { describe, expect, it } from "vitest";
import type { z } from "zod";

import { rules } from "./rules";

const ok = (schema: z.ZodString, value: string) => schema.safeParse(value).success;

describe("rules", () => {
  it("CPF com dígito verificador", () => {
    for (const v of ["52998224725", "529.982.247-25", "11144477735", "111.444.777-35"]) {
      expect(ok(rules.cpf(), v), v).toBe(true);
    }
    for (const v of [
      "52998224724",
      "529.982.247-24",
      "11111111111",
      "111.111.111-11",
      "5299822472",
    ]) {
      expect(ok(rules.cpf(), v), v).toBe(false);
    }
  });

  it("CNPJ numérico e alfanumérico", () => {
    for (const v of [
      "11222333000181",
      "11.222.333/0001-81",
      "12ABC34501DE35",
      "12.ABC.345/01DE-35",
    ]) {
      expect(ok(rules.cnpj(), v), v).toBe(true);
    }
    for (const v of ["11222333000180", "00000000000000", "12ABC34501DE36", "1122233300018"]) {
      expect(ok(rules.cnpj(), v), v).toBe(false);
    }
  });

  it("telefone fixo e celular", () => {
    for (const v of ["11912345678", "(11) 91234-5678", "1131234567", "(11) 3123-4567"]) {
      expect(ok(rules.phone(), v), v).toBe(true);
    }
    for (const v of ["11812345678", "1112345678", "0131234567", "(11) 91234-567"]) {
      expect(ok(rules.phone(), v), v).toBe(false);
    }
  });

  it("CEP", () => {
    for (const v of ["01310100", "01310-100"]) expect(ok(rules.cep(), v), v).toBe(true);
    for (const v of ["0131010", "00000000", "01310-10"]) expect(ok(rules.cep(), v), v).toBe(false);
  });

  it("aceita só a forma crua ou a mascarada completa", () => {
    for (const v of ["529982247-25", "529.982.247-25 ", "a52998224725"]) {
      expect(ok(rules.cpf(), v), v).toBe(false);
    }
    expect(ok(rules.cnpj(), "12abc34501de35")).toBe(false);
  });

  it("a falha é uma issue com o preset", () => {
    const cpf = rules.cpf().safeParse("52998224724").error?.issues;
    expect(cpf).toHaveLength(1);
    expect(cpf?.[0]).toMatchObject({ code: "custom", params: { kitRule: "cpf" } });
    const cep = rules.cep().safeParse("00000000").error?.issues;
    expect(cep).toHaveLength(1);
    expect(cep?.[0]).toMatchObject({ code: "custom", params: { kitRule: "cep" } });
  });

  it("vazio", () => {
    const issues = rules.cpf().safeParse("").error?.issues;
    expect(issues).toHaveLength(1);
    expect(issues?.[0]?.code).toBe("too_small");
    expect(rules.cpf({ required: false }).safeParse("").success).toBe(true);
    expect(rules.cpf({ required: false }).safeParse("52998224724").success).toBe(false);
  });

  it("required: false aceita undefined (o vazio do FormBuilder)", () => {
    expect(rules.phone({ required: false }).safeParse(undefined).success).toBe(true);
    expect(rules.phone().safeParse(undefined).success).toBe(false);
  });

  it("message explícita", () => {
    const issues = rules
      .cnpj({ message: "CNPJ do fornecedor inválido." })
      .safeParse("11222333000180").error?.issues;
    expect(issues?.[0]?.message).toBe("CNPJ do fornecedor inválido.");
  });
});
