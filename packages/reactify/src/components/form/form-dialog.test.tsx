import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { ConfirmHost } from "../feedback/confirm-dialog/confirm-dialog";
import { FormDialog } from "./form-dialog";
import type { FormSection } from "./form-sections";

const schema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  role: z.string().optional(),
});
type Values = z.infer<typeof schema>;

const sections: FormSection<Values>[] = [
  {
    id: "identity",
    fields: [
      { type: "text", name: "name", label: "Nome" },
      { type: "text", name: "description", label: "Descrição" },
    ],
  },
  { id: "details", fields: [{ type: "text", name: "role", label: "Papel" }] },
];

function Harness(props: {
  loadDefaults?: () => Promise<Partial<Values>>;
  onSubmit?: (values: Values) => Promise<void>;
  steps?: { title: string; sectionIds: string[] }[];
}) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <p>{open ? "estado: aberto" : "estado: fechado"}</p>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Editar agente"
        submitLabel="Salvar agente"
        schema={schema}
        sections={sections}
        defaultValues={{ name: "" }}
        onSubmit={props.onSubmit ?? (async () => {})}
        loadDefaults={props.loadDefaults}
        steps={props.steps}
      />
      <ConfirmHost />
    </>
  );
}

beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
});

async function typeName(text: string) {
  await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), text);
}

describe("FormDialog com alteração pendente", () => {
  it("Esc pede confirmação; Continuar editando mantém o que foi digitado", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", { name: "Descartar alterações?" });
    await userEvent.click(within(confirmation).getByRole("button", { name: "Continuar editando" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Triagem");
  });

  it("Esc pede confirmação; Descartar fecha", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", { name: "Descartar alterações?" });
    await userEvent.click(within(confirmation).getByRole("button", { name: "Descartar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("clique fora pede confirmação antes de fechar", async () => {
    render(<Harness />);
    await typeName("Triagem");

    const backdrop = document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]');
    expect(backdrop).not.toBeNull();
    await userEvent.click(backdrop!);

    const confirmation = await screen.findByRole("alertdialog", { name: "Descartar alterações?" });
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    await userEvent.click(within(confirmation).getByRole("button", { name: "Descartar" }));
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("sem alteração, Esc fecha direto", async () => {
    render(<Harness />);
    await screen.findByRole("textbox", { name: "Nome" });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});

describe("FormDialog com loadDefaults", () => {
  it("mostra o carregamento e depois os valores carregados", async () => {
    let resolve!: (values: Partial<Values>) => void;
    const loadDefaults = () => new Promise<Partial<Values>>((done) => (resolve = done));
    render(<Harness loadDefaults={loadDefaults} />);

    expect(await screen.findByRole("status", { name: "Carregando dados" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Nome" })).not.toBeInTheDocument();

    await act(async () => resolve({ name: "Triagem de chamados" }));

    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Triagem de chamados");
    // Valor carregado não conta como alteração: fecha sem pedir confirmação.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });
});

describe("FormDialog em etapas", () => {
  const steps = [
    { title: "Identidade", sectionIds: ["identity"] },
    { title: "Detalhes", sectionIds: ["details"] },
  ];

  it("só avança com a etapa atual válida e envia na última", async () => {
    const onSubmit = vi.fn(async () => {});
    render(<Harness steps={steps} onSubmit={onSubmit} />);

    await userEvent.click(await screen.findByRole("button", { name: "Próximo" }));
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.queryByRole("textbox", { name: "Papel" })).not.toBeInTheDocument();

    await typeName("Triagem");
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    await userEvent.type(await screen.findByRole("textbox", { name: "Papel" }), "Atendimento");
    await userEvent.click(screen.getByRole("button", { name: "Salvar agente" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ name: "Triagem", role: "Atendimento" }),
    );
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("submit do form (Enter num campo) na etapa intermediária valida e avança, sem enviar", async () => {
    const onSubmit = vi.fn(async () => {});
    render(<Harness steps={steps} onSubmit={onSubmit} />);

    // O jsdom/user-event não faz o envio implícito por botão de fora do form
    // (`form={id}`); o navegador faz. Aqui, o submit direto.
    await typeName("Triagem");
    fireEvent.submit(screen.getByRole("textbox", { name: "Nome" }).closest("form")!);

    expect(await screen.findByRole("textbox", { name: "Papel" })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
