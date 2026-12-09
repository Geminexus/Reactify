import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { normalizeOptions, optionSupport, optionText, sameOptionValue } from "./field-options";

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
      { value: 7, label: "Mercado Sol", item: customers[0] },
      { value: 12, label: "Padaria Estrela", item: customers[1] },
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
      { value: "c-7", label: "MERCADO SOL", item: customers[0] },
      { value: "c-12", label: "PADARIA ESTRELA", item: customers[1] },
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

describe("normalizeOptions com rótulo em nó", () => {
  it("copia textValue, a descrição em nó e o motivo do disabled", () => {
    const label = createElement("strong", null, "Caneca");
    const description = createElement("em", null, "SKU CAN-01");
    expect(
      normalizeOptions([
        { value: 1, label, textValue: "Caneca", description },
        { value: 2, label: "Luminária", disabled: "Sem estoque" },
      ]),
    ).toEqual([
      { value: 1, label, textValue: "Caneca", description },
      { value: 2, label: "Luminária", disabled: "Sem estoque" },
    ]);
  });

  it("textos e opções do kit não ganham item", () => {
    expect(normalizeOptions(["Pago"])[0]).not.toHaveProperty("item");
    expect(normalizeOptions([{ value: 1, label: "Caneca" }])[0]).not.toHaveProperty("item");
  });
});

describe("optionText", () => {
  it("rótulo em texto é o texto; em nó, o textValue", () => {
    expect(optionText({ value: 1, label: "Caneca" }, "SelectField")).toBe("Caneca");
    expect(
      optionText(
        { value: 1, label: createElement("strong", null, "Caneca"), textValue: "Caneca azul" },
        "SelectField",
      ),
    ).toBe("Caneca azul");
  });

  it("nó sem textValue avisa em dev e cai no valor", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      optionText({ value: 77, label: createElement("strong", null, "Caneca") }, "SelectField"),
    ).toBe("77");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
    error.mockRestore();
  });
});

describe("optionSupport", () => {
  it("o motivo do disabled toma o lugar da descrição", () => {
    expect(optionSupport({ value: 1, label: "A", description: "SKU" })).toBe("SKU");
    expect(
      optionSupport({ value: 1, label: "A", description: "SKU", disabled: "Sem estoque" }),
    ).toBe("Sem estoque");
    expect(optionSupport({ value: 1, label: "A", description: "SKU", disabled: true })).toBe("SKU");
  });
});

describe("sameOptionValue", () => {
  it("compara pelo tipo original: texto não casa com número", () => {
    expect(sameOptionValue(42, 42)).toBe(true);
    expect(sameOptionValue("42", 42)).toBe(false);
    expect(sameOptionValue("Pago", "Pago")).toBe(true);
  });
});
