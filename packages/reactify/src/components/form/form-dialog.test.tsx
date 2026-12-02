import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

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
  confirmOnClose?: boolean;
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
        confirmOnClose={props.confirmOnClose}
      />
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

const DISCARD = { name: "Descartar alterações?" };

describe("FormDialog com alteração pendente", () => {
  it("Esc pede confirmação; Continuar editando mantém o valor e o foco no formulário", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Continuar editando" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Triagem");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Editar agente" })).toContainElement(
        document.activeElement as HTMLElement,
      ),
    );
  });

  it("Esc pede confirmação; Descartar fecha", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Descartar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("clique fora pede confirmação antes de fechar", async () => {
    render(<Harness />);
    await typeName("Triagem");

    const backdrop = document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]');
    expect(backdrop).not.toBeNull();
    await userEvent.click(backdrop!);

    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    await userEvent.click(within(confirmation).getByRole("button", { name: "Descartar" }));
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("o X (Fechar) pede confirmação", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("o Cancelar fecha sem perguntar", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });

  it("o envio bem-sucedido fecha sem perguntar", async () => {
    render(<Harness />);
    await typeName("Triagem");

    await userEvent.click(screen.getByRole("button", { name: "Salvar agente" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });

  it("durante o envio, o X não fecha nem pergunta", async () => {
    let finish!: () => void;
    const onSubmit = () => new Promise<void>((done) => (finish = done));
    render(<Harness onSubmit={onSubmit} />);
    await typeName("Triagem");
    await userEvent.click(screen.getByRole("button", { name: "Salvar agente" }));

    const close = screen.getByRole("button", { name: "Fechar" });
    await waitFor(() => expect(close).toBeDisabled());
    await userEvent.click(close);
    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    await act(async () => finish());
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("envio com falha: o X volta a funcionar, segue aberto e Esc pergunta", async () => {
    let fail!: () => void;
    const onSubmit = () =>
      new Promise<void>((_done, reject) => (fail = () => reject(new Error("rede"))));
    render(<Harness onSubmit={onSubmit} />);
    await typeName("Triagem");
    await userEvent.click(screen.getByRole("button", { name: "Salvar agente" }));
    const close = screen.getByRole("button", { name: "Fechar" });
    await waitFor(() => expect(close).toBeDisabled());

    await act(async () => fail());

    await waitFor(() => expect(close).toBeEnabled());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("confirmOnClose={false} fecha com Esc mesmo alterado", async () => {
    render(<Harness confirmOnClose={false} />);
    await typeName("Triagem");

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });

  it("sem alteração, Esc fecha direto", async () => {
    render(<Harness />);
    await screen.findByRole("textbox", { name: "Nome" });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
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
