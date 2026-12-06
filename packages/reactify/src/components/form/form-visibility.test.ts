import { describe, expect, it } from "vitest";

import type { FormSection } from "./form-sections";
import { firstVisibleSection } from "./form-visibility";

const field = { name: "cliente", type: "text", label: "Cliente" } as const;

describe("firstVisibleSection", () => {
  it("pula a seção escondida pelo show e devolve a primeira que aparece", () => {
    const sections: FormSection[] = [
      { title: "Empresa", show: (values) => values.tipo === "pj", fields: [field] },
      { title: "Entrega", fields: [field] },
      { title: "Pagamento", fields: [field] },
    ];
    expect(firstVisibleSection(sections, { tipo: "pf" })).toBe(1);
    expect(firstVisibleSection(sections, { tipo: "pj" })).toBe(0);
  });

  it("pula a seção sem nenhum campo visível", () => {
    const sections: FormSection[] = [
      { title: "Nota fiscal", fields: [{ ...field, show: () => false }] },
      { title: "Entrega", fields: [field] },
    ];
    expect(firstVisibleSection(sections, {})).toBe(1);
  });

  it("devolve -1 quando nenhuma seção aparece", () => {
    expect(firstVisibleSection([{ title: "Vazia", fields: [] }], {})).toBe(-1);
  });
});
