import { describe, expect, it } from "vitest";

import { normalizeOptions, sameOptionValue } from "./field-options";

interface Customer {
  id: number;
  nome: string;
}

const customers: Customer[] = [
  { id: 7, nome: "Mercado Sol" },
  { id: 12, nome: "Padaria Estrela" },
];

describe("normalizeOptions", () => {
  it("lista de textos vira opções com o texto como valor e rótulo", () => {
    expect(normalizeOptions(["Aberto", "Pago"])).toEqual([
      { value: "Aberto", label: "Aberto" },
      { value: "Pago", label: "Pago" },
    ]);
  });

  it("objetos da API com optionLabel e optionValue por chave", () => {
    expect(normalizeOptions(customers, "nome", "id")).toEqual([
      { value: 7, label: "Mercado Sol" },
      { value: 12, label: "Padaria Estrela" },
    ]);
  });

  it("objetos da API com optionLabel e optionValue por função", () => {
    expect(
      normalizeOptions(
        customers,
        (customer) => customer.nome.toUpperCase(),
        (customer) => `c-${customer.id}`,
      ),
    ).toEqual([
      { value: "c-7", label: "MERCADO SOL" },
      { value: "c-12", label: "PADARIA ESTRELA" },
    ]);
  });

  it("opções no formato do kit passam com descrição, desabilitada e grupo", () => {
    expect(
      normalizeOptions([
        { value: 1, label: "Caneca", description: "SKU CAN-01", group: "Cozinha" },
        { value: 2, label: "Luminária", disabled: true },
      ]),
    ).toEqual([
      { value: 1, label: "Caneca", description: "SKU CAN-01", group: "Cozinha" },
      { value: 2, label: "Luminária", disabled: true },
    ]);
  });
});

describe("sameOptionValue", () => {
  it("compara pelo tipo original: texto não casa com número", () => {
    expect(sameOptionValue(42, 42)).toBe(true);
    expect(sameOptionValue("42", 42)).toBe(false);
    expect(sameOptionValue("Pago", "Pago")).toBe(true);
  });
});
