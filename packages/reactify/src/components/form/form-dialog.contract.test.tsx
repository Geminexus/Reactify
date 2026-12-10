import type { RefObject } from "react";
import { z } from "zod";

import { describePieceContract } from "../../test/piece-contract";
import { FormDialog, formDialogParts } from "./form-dialog";
import type { FormSection } from "./form-sections";

const schema = z.object({ name: z.string().min(1), role: z.string().optional() });
type Contact = z.infer<typeof schema>;

const sections: FormSection<Contact>[] = [
  { id: "identity", title: "Dados", fields: [{ type: "text", name: "name", label: "Nome" }] },
  { id: "details", title: "Cargo", fields: [{ type: "text", name: "role", label: "Papel" }] },
];

describePieceContract({
  name: "FormDialog",
  // A raiz é o quadro do `Dialog` (`className` e `ref` chegam a ele): o `FormDialog` não
  // tem `data-slot` próprio, e o `Dialog`, o formulário, o `Stepper` e os campos têm guarda própria.
  slot: "form-dialog",
  parts: formDialogParts,
  subpieceSlots: [
    "dialog",
    "form-builder",
    "card",
    "button",
    "alert",
    "stepper",
    "text-field",
    "field",
  ],
  render: (probe) => (
    <FormDialog
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do diálogo é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      defaultOpen
      title="Novo contato"
      description="Cadastre quem recebe os pedidos."
      submitLabel="Salvar contato"
      // As partes do `Dialog` e do formulário de dentro chegam aos elementos (`formDialogParts`).
      classNames={{ footer: "contract-footer" }}
      formClassNames={{ section: "contract-section", grid: "contract-grid" }}
      schema={schema}
      sections={sections}
      steps={[
        { title: "Dados", sectionIds: ["identity"] },
        { title: "Cargo", sectionIds: ["details"] },
      ]}
      onSubmit={() => {}}
    />
  ),
  root: () => document.querySelector<HTMLElement>('[data-testid="piece-contract-probe"]')!,
  extra: [
    () => (
      <FormDialog
        defaultOpen
        title="Novo contato"
        submitLabel="Salvar contato"
        schema={schema}
        sections={sections}
        formClassNames={{ loading: "contract-loading" }}
        loadDefaults={() => new Promise<never>(() => {})}
        onSubmit={() => {}}
      />
    ),
  ],
});
