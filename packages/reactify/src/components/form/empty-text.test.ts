import { describe, expect, it } from "vitest";

import { emptyTextAsUndefined } from "./empty-text";
import type { FormSection } from "./form-sections";

interface Values {
  nome?: string;
  observacao?: string;
  entrega?: { token?: string };
  codigo?: string;
  status?: string;
  contatos?: { email?: string; ramal?: number }[];
}

const typed: FormSection<Values>[] = [
  {
    fields: [
      { type: "text", name: "nome", label: "Nome" },
      { type: "textarea", name: "observacao", label: "Observação" },
      { type: "secret", name: "entrega.token", label: "Token" },
      { type: "otp", name: "codigo", label: "Código", length: 6 },
      { type: "select", name: "status", label: "Status", options: [] },
      {
        type: "repeat",
        name: "contatos",
        fields: [
          { type: "text", name: "email", label: "E-mail" },
          { type: "number", name: "ramal", label: "Ramal" },
        ],
      },
    ],
  },
];
const sections = typed as FormSection[];

describe("emptyTextAsUndefined", () => {
  it("troca o vazio por undefined só nas folhas de texto, inclusive nos itens repetidos", () => {
    const values = {
      nome: "",
      observacao: "",
      entrega: { token: "" },
      codigo: "",
      status: "",
      contatos: [
        { email: "", ramal: 0 },
        { email: "ana@exemplo.com", ramal: 12 },
      ],
    };

    expect(emptyTextAsUndefined(sections, values)).toEqual({
      nome: undefined,
      observacao: undefined,
      entrega: { token: undefined },
      codigo: undefined,
      status: "",
      contatos: [
        { email: undefined, ramal: 0 },
        { email: "ana@exemplo.com", ramal: 12 },
      ],
    });
    // Não mexe no objeto de quem chamou.
    expect(values.contatos[0].email).toBe("");
  });

  it('texto preenchido, número e "0" ficam como estão', () => {
    expect(
      emptyTextAsUndefined(sections, { nome: "0", codigo: "123456", contatos: [{ ramal: 0 }] }),
    ).toEqual({ nome: "0", codigo: "123456", contatos: [{ ramal: 0 }] });
  });

  it("sem valores devolve um objeto vazio", () => {
    expect(emptyTextAsUndefined(sections, undefined)).toEqual({});
  });
});
