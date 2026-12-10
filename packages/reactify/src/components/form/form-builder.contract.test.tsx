import type { RefObject } from "react";
import { z } from "zod";

import { describePieceContract } from "../../test/piece-contract";
import { FormBuilder, formBuilderParts } from "./form-builder";
import type { FormSection } from "./form-sections";

const schema = z.object({
  customer: z.string().min(1),
  note: z.string().optional(),
  items: z.array(z.object({ product: z.string().min(1) })),
});
type Order = z.infer<typeof schema>;

const sections: FormSection<Order>[] = [
  {
    id: "customer",
    title: "Cliente",
    description: "Quem recebe o pedido.",
    fields: [
      { type: "text", name: "customer", label: "Cliente" },
      { type: "content", id: "total", render: () => <p>Total: R$ 120,00</p> },
    ],
    sections: [
      {
        id: "note",
        title: "Observação",
        fields: [{ type: "textarea", name: "note", label: "Nota" }],
      },
    ],
  },
  {
    id: "items",
    title: "Itens",
    collapsible: true,
    fields: [
      {
        type: "repeat",
        name: "items",
        addLabel: "Adicionar item",
        sortable: true,
        fields: [{ type: "text", name: "product", label: "Produto" }],
      },
    ],
  },
];

describePieceContract({
  name: "FormBuilder",
  slot: "form-builder",
  parts: formBuilderParts,
  // Os campos, o cartão da seção, o botão, o aviso e a barra têm guarda própria.
  subpieceSlots: ["card", "button", "alert", "save-bar", "field", "text-field", "textarea-field"],
  render: (probe) => (
    <FormBuilder
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do formulário é um `<form>`.
      ref={probe.ref as RefObject<HTMLFormElement | null>}
      schema={schema}
      sections={sections}
      defaultValues={{ customer: "Ana", items: [{ product: "Caneca" }, { product: "Prato" }] }}
      submitLabel="Salvar pedido"
      actions={<span>Rascunho</span>}
      saveBar
      onSubmit={() => {}}
    />
  ),
  extra: [
    // Carregando: o esqueleto no lugar do formulário.
    () => (
      <FormBuilder
        schema={schema}
        sections={sections}
        loadDefaults={() => new Promise<never>(() => {})}
        onSubmit={() => {}}
      />
    ),
  ],
});
