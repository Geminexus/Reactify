import { createRef, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { Button } from "../actions/button/button";
import { KitDefaults } from "../../lib/kit-defaults";
import { matchesWidth } from "../../test/match-media";
import type { FormBuilderHandle } from "./form-builder";
import { FormDialog, type FormDialogProps } from "./form-dialog";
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
  classNames?: FormDialogProps<typeof schema>["classNames"];
  formRef?: FormDialogProps<typeof schema>["formRef"];
}) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <p>{open ? "estado: aberto" : "estado: fechado"}</p>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Editar contato"
        submitLabel="Salvar contato"
        schema={schema}
        sections={sections}
        defaultValues={{ name: "" }}
        onSubmit={props.onSubmit ?? (async () => {})}
        loadDefaults={props.loadDefaults}
        steps={props.steps}
        confirmOnClose={props.confirmOnClose}
        classNames={props.classNames}
        formRef={props.formRef}
      />
    </>
  );
}

beforeEach(() => {
  // Tela de desktop: o Dialog lê `(min-width: 48rem)` pelo store da tela.
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matchesWidth(query, 1280),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
});

async function typeName(text: string) {
  await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), text);
}

const DISCARD = { name: "Descartar alterações?" };

describe("FormDialog com classNames", () => {
  it("classNames.footer chega no rodapé, somado aos padrões da chave Dialog", async () => {
    render(
      <KitDefaults value={{ Dialog: { classNames: { footer: "custom-footer-defaults" } } }}>
        <Harness classNames={{ footer: "custom-footer" }} />
      </KitDefaults>,
    );
    const dialog = await screen.findByRole("dialog", { name: "Editar contato" });
    // O rodapé é o pai direto das ações (Cancelar e o envio).
    const footer = within(dialog).getByRole("button", { name: "Cancelar" }).parentElement;
    expect(footer).toContainElement(within(dialog).getByRole("button", { name: "Salvar contato" }));
    expect(footer).toHaveClass("custom-footer", "custom-footer-defaults");
  });
});

describe("FormDialog com alteração pendente", () => {
  it("Esc pede confirmação; Continuar editando mantém o valor e o foco no formulário", async () => {
    render(<Harness />);
    await typeName("Joana");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Continuar editando" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Joana");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Editar contato" })).toContainElement(
        document.activeElement as HTMLElement,
      ),
    );
  });

  it("Esc pede confirmação; Descartar fecha", async () => {
    render(<Harness />);
    await typeName("Joana");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Descartar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("clique fora pede confirmação antes de fechar", async () => {
    render(<Harness />);
    await typeName("Joana");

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
    await typeName("Joana");

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("o Cancelar fecha sem perguntar", async () => {
    render(<Harness />);
    await typeName("Joana");

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });

  it("o envio bem-sucedido fecha sem perguntar", async () => {
    render(<Harness />);
    await typeName("Joana");

    await userEvent.click(screen.getByRole("button", { name: "Salvar contato" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });

  it("durante o envio, o X não fecha nem pergunta", async () => {
    let finish!: () => void;
    const onSubmit = () => new Promise<void>((done) => (finish = done));
    render(<Harness onSubmit={onSubmit} />);
    await typeName("Joana");
    await userEvent.click(screen.getByRole("button", { name: "Salvar contato" }));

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
    await typeName("Joana");
    await userEvent.click(screen.getByRole("button", { name: "Salvar contato" }));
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
    await typeName("Joana");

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

    await act(async () => resolve({ name: "Joana Ribeiro" }));

    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Joana Ribeiro");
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

    await typeName("Joana");
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    await userEvent.type(await screen.findByRole("textbox", { name: "Papel" }), "Atendimento");
    await userEvent.click(screen.getByRole("button", { name: "Salvar contato" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ name: "Joana", role: "Atendimento" }),
    );
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("o clickable global do Stepper não torna as etapas do diálogo clicáveis", async () => {
    render(
      <KitDefaults value={{ Stepper: { clickable: true } }}>
        <Harness steps={steps} onSubmit={vi.fn(async () => {})} />
      </KitDefaults>,
    );

    await screen.findByRole("button", { name: "Próximo" });
    // O diálogo conduz as etapas pela validação: pular por clique não vale.
    expect(screen.queryByRole("button", { name: /Detalhes/ })).not.toBeInTheDocument();
  });

  it("submit do form (Enter num campo) na etapa intermediária valida e avança, sem enviar", async () => {
    const onSubmit = vi.fn(async () => {});
    render(<Harness steps={steps} onSubmit={onSubmit} />);

    // O jsdom/user-event não faz o envio implícito por botão de fora do form
    // (`form={id}`); o navegador faz. Aqui, o submit direto.
    await typeName("Joana");
    fireEvent.submit(screen.getByRole("textbox", { name: "Nome" }).closest("form")!);

    expect(await screen.findByRole("textbox", { name: "Papel" })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("formRef.submit() só envia na última etapa e fecha como o botão", async () => {
    const ref = createRef<FormBuilderHandle<Values>>();
    const onSubmit = vi.fn(async () => {});
    render(<Harness steps={steps} onSubmit={onSubmit} formRef={ref} />);
    await typeName("Joana");
    let sent: boolean | undefined;

    await act(async () => {
      sent = await ref.current!.submit();
    });
    expect(sent).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    await screen.findByRole("textbox", { name: "Papel" });
    await act(async () => {
      sent = await ref.current!.submit();
    });

    expect(sent).toBe(true);
    expect(onSubmit).toHaveBeenCalledWith({ name: "Joana" });
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());

    // Fechada, a caixa não envia os valores da sessão que acabou.
    await act(async () => {
      sent = await ref.current!.submit();
    });
    expect(sent).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

const dialogProps = {
  title: "Editar contato",
  submitLabel: "Salvar contato",
  schema,
  sections,
  defaultValues: { name: "" },
};

describe("FormDialog não controlado e gatilho", () => {
  it("trigger abre sem estado no app e o envio fecha", async () => {
    render(
      <FormDialog
        {...dialogProps}
        trigger={<Button>Novo contato</Button>}
        onSubmit={async () => {}}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Novo contato" }));
    await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), "Joana");
    await userEvent.click(screen.getByRole("button", { name: "Salvar contato" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("o onClick do trigger segue valendo", async () => {
    const onClick = vi.fn();
    render(
      <FormDialog
        {...dialogProps}
        trigger={<Button onClick={onClick}>Novo contato</Button>}
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Novo contato" }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(await screen.findByRole("dialog", { name: "Editar contato" })).toBeInTheDocument();
  });

  it("trigger com open controlado chama onOpenChange(true)", async () => {
    const onOpenChange = vi.fn();
    render(
      <FormDialog
        {...dialogProps}
        open={false}
        onOpenChange={onOpenChange}
        trigger={<Button>Novo contato</Button>}
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Novo contato" }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("defaultOpen começa aberto", async () => {
    render(<FormDialog {...dialogProps} defaultOpen onSubmit={async () => {}} />);

    expect(await screen.findByRole("dialog", { name: "Editar contato" })).toBeInTheDocument();
  });

  it("sem open, defaultOpen nem trigger avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<FormDialog {...dialogProps} onSubmit={async () => {}} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("FormDialog:"));
    error.mockRestore();
  });
});

describe("FormDialog com actions, classes e formRef", () => {
  it("actions entra no rodapé antes do Cancelar", async () => {
    render(
      <FormDialog
        {...dialogProps}
        defaultOpen
        onSubmit={async () => {}}
        actions={
          <Button variant="outlined" color="destructive">
            Excluir contato
          </Button>
        }
      />,
    );

    const remove = await screen.findByRole("button", { name: "Excluir contato" });
    const cancel = screen.getByRole("button", { name: "Cancelar" });
    expect(remove.parentElement).toBe(cancel.parentElement);
    expect(remove.compareDocumentPosition(cancel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("formClassNames e o KitDefaults FormBuilder chegam às seções", async () => {
    render(
      <KitDefaults value={{ FormBuilder: { classNames: { section: "section-defaults" } } }}>
        <FormDialog
          {...dialogProps}
          defaultOpen
          onSubmit={async () => {}}
          sections={[
            { title: "Identidade", fields: [{ type: "text", name: "name", label: "Nome" }] },
          ]}
          formClassNames={{ section: "section-instance" }}
        />
      </KitDefaults>,
    );

    const heading = await screen.findByRole("heading", { name: "Identidade" });
    expect(heading.closest(".section-instance")).not.toBeNull();
    expect(heading.closest(".section-defaults")).not.toBeNull();
  });

  it("formRef funciona dentro do diálogo", async () => {
    const ref = createRef<FormBuilderHandle<Values>>();
    render(<FormDialog {...dialogProps} defaultOpen formRef={ref} onSubmit={async () => {}} />);
    await screen.findByRole("textbox", { name: "Nome" });

    act(() => ref.current!.setValues({ name: "Joana" }));

    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Joana");
    expect(ref.current!.isDirty()).toBe(true);
  });

  it("o handle do formRef é o mesmo entre renderizações", async () => {
    const ref = createRef<FormBuilderHandle<Values>>();
    const { rerender } = render(
      <FormDialog {...dialogProps} defaultOpen formRef={ref} onSubmit={async () => {}} />,
    );
    await screen.findByRole("textbox", { name: "Nome" });
    const first = ref.current;

    rerender(
      <FormDialog
        {...dialogProps}
        title="Outro título"
        defaultOpen
        formRef={ref}
        onSubmit={async () => {}}
      />,
    );

    expect(first).not.toBeNull();
    expect(ref.current).toBe(first);
  });

  it("validateOn da chave FormBuilder do KitDefaults vale no diálogo", async () => {
    render(
      <KitDefaults value={{ FormBuilder: { validateOn: "change" } }}>
        <FormDialog {...dialogProps} defaultOpen onSubmit={async () => {}} />
      </KitDefaults>,
    );
    const name = await screen.findByRole("textbox", { name: "Nome" });

    await userEvent.type(name, "J");
    await userEvent.clear(name);

    await waitFor(() => expect(name).toHaveAttribute("aria-invalid", "true"));
  });

  it("seção recolhida com erro nasce aberta no diálogo", async () => {
    const ref = createRef<FormBuilderHandle<Values>>();
    render(
      <FormDialog
        {...dialogProps}
        defaultOpen
        formRef={ref}
        sections={[
          { fields: [{ type: "text", name: "name", label: "Nome" }] },
          {
            title: "Mais detalhes",
            defaultOpen: false,
            fields: [{ type: "text", name: "role", label: "Papel" }],
          },
        ]}
        onSubmit={async () => {}}
      />,
    );
    const toggle = await screen.findByRole("button", { name: "Mais detalhes" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    act(() => ref.current!.setErrors({ role: "Papel inválido." }));

    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });
});

// A API não aceita o que o diálogo não desenha.
void (() => (
  <FormDialog
    {...dialogProps}
    onSubmit={async () => {}}
    // @ts-expect-error saveBar não existe no FormDialog
    saveBar
  />
));

describe("FormDialog: foco, veto do gatilho e ações no envio", () => {
  async function openByTrigger() {
    render(
      <FormDialog
        {...dialogProps}
        trigger={<Button>Novo contato</Button>}
        onSubmit={async () => {}}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Novo contato" });
    await userEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Editar contato" });
    return trigger;
  }

  it("o foco volta ao gatilho ao fechar pelo Cancelar", async () => {
    const trigger = await openByTrigger();

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("o foco volta ao gatilho ao fechar com Esc", async () => {
    const trigger = await openByTrigger();

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("preventDefault no onClick do gatilho impede de abrir", async () => {
    render(
      <FormDialog
        {...dialogProps}
        trigger={<Button onClick={(event) => event.preventDefault()}>Novo contato</Button>}
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Novo contato" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("actions em função recebe submitting e a ação desabilita durante o envio", async () => {
    let finish!: () => void;
    const onSubmit = () => new Promise<void>((done) => (finish = done));
    render(
      <FormDialog
        {...dialogProps}
        defaultOpen
        onSubmit={onSubmit}
        actions={({ submitting }) => <Button disabled={submitting}>Excluir contato</Button>}
      />,
    );
    await typeName("Joana");
    expect(screen.getByRole("button", { name: "Excluir contato" })).toBeEnabled();

    await userEvent.click(screen.getByRole("button", { name: "Salvar contato" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Excluir contato" })).toBeDisabled(),
    );
    await act(async () => finish());
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
