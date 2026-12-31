import { useState, type ComponentProps } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import type { ClassNames } from "@geminexus/reactify/lib/customization";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  Dialog,
  DialogFold,
  useDialogControls,
  type DialogPart,
} from "@geminexus/reactify/components/overlay/dialog/dialog";
// A caixa de confirmação carrega sob demanda. Estático aqui, o módulo já está
// na memória quando a story abre a caixa: o `findByRole("alertdialog")` não
// espera a primeira transformação dele, que com a máquina carregada passava
// do tempo da busca.
import "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog-view";
import preview from "../../.storybook/preview";
import {
  dragSheetDown,
  releaseMotion,
  sampleSheetHeights,
  waitForRest,
  withMotion,
} from "./sheet-gesture";

// Os estados abrem pelo `trigger` e fecham pelo `close()` das ações, sem
// estado de aberto no app.
type DemoProps = ComponentProps<typeof Dialog>;

const fieldClass = "h-11 w-full rounded-md border border-input bg-background px-3 text-body";

const nameField = (
  <input aria-label="Nome do projeto" defaultValue="Reforma da loja" className={fieldClass} />
);

/** Cancelar e Salvar que fecham pelo `close()` das ações. */
function renameActions({ close }: { close: () => void }) {
  return (
    <>
      <Button variant="outlined" color="neutral" onClick={close}>
        Cancelar
      </Button>
      <Button variant="flat" color="primary" onClick={close}>
        Salvar nome
      </Button>
    </>
  );
}

const renameTrigger = (
  <Button variant="flat" color="primary">
    Renomear projeto
  </Button>
);
/** O "salvar" do app no exemplo de formulário: recebe o nome enviado. */
const saveCustomer = fn();

/** Formulário de cliente: Enter num campo ou o Salvar enviam. */
function CustomerSubmitDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Novo cliente
        </Button>
      }
      title="Novo cliente"
      description="Os dados aparecem nos próximos pedidos e faturas."
      confirmOnClose
      onSubmit={(event, { close }) => {
        saveCustomer(new FormData(event.currentTarget).get("name"));
        close();
      }}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button type="submit" variant="flat" color="primary">
            Salvar cliente
          </Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-ui">
          Nome do cliente
          <input name="name" required autoComplete="organization" className={fieldClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-ui">
          E-mail para faturas
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="financeiro@empresa.com.br"
            className={fieldClass}
          />
        </label>
      </div>
    </Dialog>
  );
}

/** Termos que a pessoa precisa aceitar: sem X, Esc nem clique fora. */
function TermsDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Aceitar os termos
        </Button>
      }
      closable={false}
      persistent
      title="Termos de uso do espaço"
      description="Para continuar, aceite os termos ou saia do espaço."
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Sair do espaço
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Aceitar
          </Button>
        </>
      )}
    >
      <p className="text-body">
        Os projetos deste espaço guardam o histórico de alterações por 90 dias para auditoria.
      </p>
    </Dialog>
  );
}

/** O pedido só segue com um depósito escolhido; o X continua valendo. */
function WarehouseDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Separar pedido 4821
        </Button>
      }
      persistent
      title="Escolha o depósito de saída"
      description="O pedido 4821 só segue para separação com um depósito definido."
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Depósito Norte
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Depósito Centro
          </Button>
        </>
      )}
    >
      <p className="text-body">
        O Centro tem as 12 unidades em estoque; o Norte, 9, e completa o resto em 2 dias.
      </p>
    </Dialog>
  );
}

/** Nomes do exemplo: o rascunho abre sempre com um diferente do salvo. */
const projectNames = ["Reforma da loja", "Reforma da loja do centro"];

/**
 * Guarda o que foi digitado: com alteração, fechar sem o Cancelar pergunta. O
 * rascunho já abre alterado, então a pergunta aparece na primeira tentativa de
 * fechar; sem isso, quem fecha sem editar vê o diálogo fechar direto e acha
 * que o `confirmOnClose` não funciona.
 */
function ConfirmOnCloseDemo(props: DemoProps) {
  const [saved, setSaved] = useState(projectNames[0]);
  const [name, setName] = useState(saved);
  return (
    <Dialog
      {...props}
      trigger={
        <Button
          variant="flat"
          color="primary"
          onClick={() =>
            setName(projectNames.find((candidate) => candidate !== saved) ?? projectNames[0])
          }
        >
          Renomear projeto
        </Button>
      }
      confirmOnClose={() => name !== saved}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button
            variant="flat"
            color="primary"
            onClick={() => {
              setSaved(name);
              close();
            }}
          >
            Salvar nome
          </Button>
        </>
      )}
    >
      <input
        aria-label="Nome do projeto"
        value={name}
        onChange={(event) => setName(event.target.value)}
        className={fieldClass}
      />
      <p className="mt-2 text-caption text-muted-foreground">
        O nome ainda não foi salvo: Esc, clique fora e o X perguntam antes de descartar.
      </p>
    </Dialog>
  );
}

/** O caso real da story `Customizado`: faixas marcadas e um fundo mais escuro. */
const customClassNames = {
  // O fundo escurece nos dois temas, como o `bg-black/10` padrão do kit (não
  // há token de véu; `foreground` clarearia o fundo no tema escuro).
  backdrop: "bg-black/40",
  header: "border-b border-border pb-4",
  title: "font-semibold",
  description: "text-caption",
  body: "py-4",
  footer: "border-t border-border pt-4",
  close: "rounded-full",
  handle: "after:bg-primary/60",
} satisfies ClassNames<DialogPart>;

function CustomDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Editar endereço de entrega
        </Button>
      }
      title="Endereço de entrega"
      description="Vale para o pedido 4821 e para as próximas compras deste cliente."
      classNames={customClassNames}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Salvar endereço
          </Button>
        </>
      )}
    >
      <input
        aria-label="Rua e número"
        defaultValue="Rua das Laranjeiras, 120"
        className={fieldClass}
      />
    </Dialog>
  );
}

/**
 * O "Descartar" só do cadastro de cliente: o `KitDefaults` em volta do Dialog
 * troca a pergunta, embrulha o rótulo do botão e deixa o Continuar editando
 * em negrito.
 */
const customerDiscard: KitDefaults = {
  Confirmation: {
    classNames: { cancel: "font-semibold" },
    slots: {
      title: "Descartar o cadastro do cliente?",
      description: "Nome, documento e endereço preenchidos aqui não serão salvos.",
      confirm: (vars, renderDefault) =>
        vars.kind === "discard" ? <>{renderDefault()} cadastro</> : renderDefault(),
    },
  },
};

function CustomerFormDemo(props: DemoProps) {
  return (
    <KitDefaults value={customerDiscard}>
      <Dialog
        {...props}
        trigger={
          <Button variant="flat" color="primary">
            Cadastrar cliente
          </Button>
        }
        title="Novo cliente"
        description="Os dados ficam no cadastro e aparecem nos próximos pedidos."
        confirmOnClose
        actions={({ close }) => (
          <>
            <Button variant="outlined" color="neutral" onClick={close}>
              Cancelar
            </Button>
            <Button variant="flat" color="primary" onClick={close}>
              Salvar cliente
            </Button>
          </>
        )}
      >
        <input
          aria-label="Nome do cliente"
          defaultValue="Mercearia Boa Vista"
          className={fieldClass}
        />
      </Dialog>
    </KitDefaults>
  );
}

const phone = { viewport: { value: "celular", isRotated: false } };

const meta = preview.meta({
  title: "Overlay/Dialog",
  component: Dialog,
  args: {
    onOpenChange: fn(),
    onOpenChangeComplete: fn(),
    title: "Renomear projeto",
    description: "O nome aparece nas tarefas e nos relatórios.",
    size: "md",
    fullscreen: false,
    mobile: "sheet",
    closable: true,
    persistent: false,
    loading: false,
    role: "dialog",
  },
  argTypes: {
    titleHidden: {
      control: "boolean",
      description:
        "Deixa o título só para o leitor de tela. Aceita valor por breakpoint, como `{ mobile: true }`; sem descrição, o cabeçalho some junto.",
      table: { defaultValue: { summary: "false" } },
    },
    background: {
      control: false,
      description:
        "Fundo atrás do painel inteiro, no formato dele, parado enquanto o corpo rola (parte `background`).",
    },
    open: {
      control: false,
      description:
        "Estado aberto controlado, com `onOpenChange`. Sem ele, o diálogo guarda o próprio estado (as stories abrem pelo `trigger`).",
    },
    defaultOpen: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Começa aberto, no modo não controlado.",
    },
    onOpenChange: { action: "onOpenChange", description: "Pedido de abrir ou fechar." },
    onOpenChangeComplete: {
      action: "onOpenChangeComplete",
      description: "Chamado quando a animação de abrir ou de fechar termina.",
    },
    trigger: {
      control: false,
      description:
        "Elemento que abre o diálogo (um `Button`); o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre.",
    },
    title: { control: "text", description: "Título; é o nome acessível do diálogo." },
    description: { control: "text", description: "Frase de apoio opcional." },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      table: { defaultValue: { summary: "md" } },
      description: "Largura máxima a partir de `sm`; não vale em tela cheia nem no sheet.",
    },
    fullscreen: {
      control: "inline-radio",
      options: [false, true, "mobile"],
      table: { defaultValue: { summary: "false" } },
      description:
        'Tela cheia em qualquer tamanho (`true`) ou só no celular (`"mobile"`), dentro da área segura do aparelho.',
    },
    mobile: {
      control: "inline-radio",
      options: ["sheet", "dialog"],
      table: { defaultValue: { summary: "sheet" } },
      description:
        "Forma abaixo de `md`: bottom sheet com alça (`sheet`) ou a caixa centrada (`dialog`).",
    },
    breakpointsOf: {
      control: "inline-radio",
      options: ["screen", "container"],
      table: { defaultValue: { summary: "screen" } },
      description:
        'De onde vêm os breakpoints do conteúdo: a tela (`screen`) ou, com `"container"`, a largura da caixa (ou do sheet).',
    },
    closable: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description: "Mostra o X (Fechar). Com `false`, o diálogo fecha pelas ações.",
    },
    persistent: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        "Esc, clique fora e arrastar para baixo não fecham; o diálogo pulsa. Fecha só por botão.",
    },
    loading: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        "Trabalho em andamento (um envio): nenhuma via fecha nem pergunta. O X fica desabilitado; Esc, clique fora, o gesto e a alça pulsam. Só o `close()` e o fechar programático fecham.",
    },
    role: {
      control: "inline-radio",
      options: ["dialog", "alertdialog"],
      table: { defaultValue: { summary: "dialog" } },
      description:
        'Papel do popup. `"alertdialog"` é das confirmações do próprio kit (`confirm()` e "Descartar alterações?").',
    },
    actions: {
      control: false,
      description:
        "Ações do rodapé; o botão principal é o último. Em função, recebe `{ close }`, que fecha sem perguntar.",
    },
    children: {
      control: false,
      description: "Corpo; rola quando passa da altura. Em função, recebe `{ close }`.",
    },
    onSubmit: {
      control: false,
      description:
        'Torna corpo e rodapé um `<form>`: Enter num campo ou um `type="submit"` envia. O kit chama `preventDefault`; o segundo argumento traz `{ close }`.',
    },
    confirmOnClose: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        'Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". Aceita função, lida na hora de fechar. O `close()` e o fechar programático não perguntam.',
    },
    className: {
      control: false,
      description:
        "Classes extras no popup (a caixa ou o sheet). A largura da caixa já vem com prefixo de breakpoint: troque-a com o mesmo prefixo.",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte: `backdrop`, `header`, `title`, `description`, `body`, `footer`, `close` e `handle` (só no sheet) (`dialogParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Diálogo modal com título, corpo que rola e rodapé de ações; no celular, bottom sheet com alça.",
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <Dialog {...args} trigger={renameTrigger} actions={renameActions}>
      {nameField}
    </Dialog>
  ),
  // Integração no navegador: abre pelo botão com o foco no campo, Esc fecha e
  // o foco volta ao botão que abriu.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O diálogo vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Renomear projeto" });

    await userEvent.click(trigger);
    await body.findByRole("dialog", { name: "Renomear projeto" });
    await waitFor(() =>
      expect(body.getByRole("textbox", { name: "Nome do projeto" })).toHaveFocus(),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

export const Celular = meta.story({
  name: "Celular (sheet)",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "Bottom sheet com alça: tocar nela alterna a tela inteira, e arrastar para baixo fecha.",
      },
    },
  },
  render: Playground.input.render,
  // As ações empilham no celular: a principal (a última no DOM) fica embaixo,
  // na mesma ordem em que o Tab percorre.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await body.findByRole("dialog", { name: "Renomear projeto" });
    const buttons = within(dialog).getAllByRole("button", { name: /Cancelar|Salvar/ });
    const secondary = buttons[0].getBoundingClientRect();
    const primary = buttons[buttons.length - 1].getBoundingClientRect();
    await expect(primary.top).toBeGreaterThanOrEqual(secondary.bottom);
  },
});

export const CelularComoDialog = meta.story({
  name: "Celular como dialog",
  globals: phone,
  args: { mobile: "dialog" },
  render: Playground.input.render,
});

export const DialogoSobreOSheet = meta.story({
  name: "Diálogo aberto de dentro do sheet",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          'Uma caixa (`mobile="dialog"`) aberta de dentro do bottom sheet: o toque fora dela fecha só a caixa, e o sheet continua aberto.',
      },
    },
  },
  render: (args) => (
    <Dialog {...args} trigger={renameTrigger}>
      <Dialog
        mobile="dialog"
        title="Foto da entrega"
        trigger={<Button variant="outlined">Ampliar a foto</Button>}
      >
        <p className="text-body">Pedido 2026-0457 na portaria, 14h32.</p>
      </Dialog>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const { page } = await openSheet(canvasElement);
    await userEvent.click(page.getByRole("button", { name: "Ampliar a foto" }));
    const photo = await page.findByRole("dialog", { name: "Foto da entrega" });
    await waitForRest(photo);

    // O toque de verdade: o elemento que está no canto da tela, fora da caixa.
    const outside = canvasElement.ownerDocument.elementFromPoint(8, 8);
    if (!outside) throw new Error("Nada no canto da tela.");
    await expect(photo.contains(outside)).toBe(false);
    await userEvent.click(outside);

    await waitFor(() => expect(page.queryByRole("dialog", { name: "Foto da entrega" })).toBeNull());
    // Só a caixa fecha: o sheet de baixo segue aberto.
    await expect(page.getByRole("dialog", { name: "Renomear projeto" })).toBeVisible();
  },
});

export const TelaCheia = meta.story({
  name: "Tela cheia",
  args: { fullscreen: true },
  render: Playground.input.render,
});

export const TelaCheiaCelular = meta.story({
  name: "Tela cheia no celular",
  globals: phone,
  args: { fullscreen: "mobile" },
  parameters: {
    docs: {
      description: {
        story: '`fullscreen="mobile"`: tela cheia no celular, dentro da área segura do aparelho.',
      },
    },
  },
  render: Playground.input.render,
});

export const ComFormulario = meta.story({
  name: "Com formulário",
  parameters: {
    docs: {
      description: {
        story:
          "Com `onSubmit`, Enter num campo envia uma vez, e o `close()` do segundo argumento fecha.",
      },
    },
  },
  render: (args) => <CustomerSubmitDemo {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    saveCustomer.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Novo cliente" }));
    const name = await body.findByRole("textbox", { name: "Nome do cliente" });

    await userEvent.type(name, "Mercearia Boa Vista{Enter}");

    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
    expect(saveCustomer).toHaveBeenCalledTimes(1);
    expect(saveCustomer).toHaveBeenCalledWith("Mercearia Boa Vista");
  },
});

export const ComFormularioNoCelular = meta.story({
  name: "Com formulário no celular",
  globals: phone,
  render: ComFormulario.input.render,
});

export const SemFechar = meta.story({
  name: "Sem fechar",
  parameters: {
    docs: {
      description: {
        story:
          "`closable={false}` tira o X e `persistent` recusa Esc, clique fora e o gesto: a pessoa decide por uma das ações.",
      },
    },
  },
  render: (args) => <TermsDemo {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Aceitar os termos" }));
    await body.findByRole("dialog", { name: "Termos de uso do espaço" });

    expect(body.queryByRole("button", { name: "Fechar" })).not.toBeInTheDocument();
    await userEvent.click(body.getByRole("button", { name: "Aceitar" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

export const SemFecharNoCelular = meta.story({
  name: "Sem fechar no celular",
  globals: phone,
  render: (args) => <TermsDemo {...args} />,
});

export const Persistente = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Esc, clique fora e arrastar para baixo não fecham: o diálogo pulsa para avisar.",
      },
    },
  },
  render: (args) => <WarehouseDemo {...args} />,
});

export const PersistenteNoCelular = meta.story({
  name: "Persistente no celular",
  globals: phone,
  render: (args) => <WarehouseDemo {...args} />,
});

export const ConfirmarAoFechar = meta.story({
  name: "Confirmar ao fechar",
  parameters: {
    docs: {
      description: {
        story: 'O nome abre alterado: Esc, clique fora e o X perguntam "Descartar alterações?".',
      },
    },
  },
  render: (args) => <ConfirmOnCloseDemo {...args} />,
  // Integração no navegador: sem editar nada (o rascunho já abre alterado),
  // Esc e o X perguntam; o Cancelar fecha direto.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    await body.findByRole("textbox", { name: "Nome do projeto" });

    for (const close of [
      () => userEvent.keyboard("{Escape}"),
      () => userEvent.click(body.getByRole("button", { name: "Fechar" })),
    ]) {
      await close();
      const confirmation = await body.findByRole("alertdialog", {
        name: "Descartar alterações?",
      });
      await userEvent.click(
        within(confirmation).getByRole("button", { name: "Continuar editando" }),
      );
      await waitFor(() => expect(body.queryByRole("alertdialog")).not.toBeInTheDocument());
      expect(body.getByRole("dialog", { name: "Renomear projeto" })).toBeInTheDocument();
    }

    await userEvent.click(body.getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
    expect(body.queryByRole("alertdialog")).not.toBeInTheDocument();
  },
});

export const ConfirmarAoFecharNoCelular = meta.story({
  name: "Confirmar ao fechar no celular",
  globals: phone,
  render: (args) => <ConfirmOnCloseDemo {...args} />,
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Classes em todas as partes (`dialogParts`); a alça (`handle`) só existe no sheet.",
      },
    },
  },
  render: (args) => <CustomDemo {...args} />,
  // Integração no navegador: com as classes nas partes, o título continua
  // nomeando o diálogo e a descrição continua descrevendo-o.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Editar endereço de entrega" }));
    expect(
      await body.findByRole("dialog", {
        name: "Endereço de entrega",
        description: "Vale para o pedido 4821 e para as próximas compras deste cliente.",
      }),
    ).toBeInTheDocument();
  },
});

export const CustomizadoNoCelular = meta.story({
  name: "Customizado no celular",
  globals: phone,
  render: (args) => <CustomDemo {...args} />,
});

export const DescartarCustomizado = meta.story({
  name: "Descartar customizado",
  parameters: {
    docs: {
      description: {
        story:
          'O "Descartar alterações?" trocado só neste diálogo, por um `KitDefaults` com a chave `Confirmation`.',
      },
    },
  },
  render: (args) => <CustomerFormDemo {...args} />,
  // Integração no navegador: a pergunta trocada continua nomeando o alertdialog.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await body.findByRole("dialog", { name: "Novo cliente" });
    await userEvent.keyboard("{Escape}");
    const confirmation = await body.findByRole("alertdialog", {
      name: "Descartar o cadastro do cliente?",
    });
    expect(
      within(confirmation).getByRole("button", { name: "Descartar cadastro" }),
    ).toBeInTheDocument();
  },
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  render: (args) => (
    <Dialog
      {...args}
      trigger={renameTrigger}
      title="Renomear o projeto de conferência de notas fiscais eletrônicas de fornecedores internacionais"
      description="O nome novo aparece em todas as tarefas, nos documentos anexados a este projeto e nos relatórios mensais de custo."
      actions={renameActions}
    >
      <p className="text-body">
        {Array.from(
          { length: 12 },
          () => "Linha de conteúdo longo para testar a rolagem do corpo.",
        ).join(" ")}
      </p>
    </Dialog>
  ),
});

/** Etapa 1 com campo e etapa 2 de resumo longo: as duas rolam com a mesma ponta. */
function StepSwap() {
  const [step, setStep] = useState(1);
  return (
    <Dialog
      trigger={renameTrigger}
      title="Conferir pedido"
      actions={() => (
        <Button variant="flat" color="primary" onClick={() => setStep(2)}>
          Avançar
        </Button>
      )}
    >
      {step === 1 ? (
        <div className="flex flex-col gap-3">
          <input aria-label="Nota da conferência" className={fieldClass} />
          {Array.from({ length: 24 }, (_, index) => (
            <p key={index} className="text-body">
              Volume {index + 1} do pedido 2026-0457, conferido na doca.
            </p>
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-3 text-body">
          {Array.from({ length: 24 }, (_, index) => (
            <li key={index}>Resumo do volume {index + 1}, somente leitura.</li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}

export const CorpoLongoComCampo = meta.story({
  name: "Corpo longo com campo",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "O corpo rola, mas o campo dentro já é uma parada de Tab: o corpo não ganha outra. Na troca para um resumo sem campo, com as mesmas pontas, o corpo passa a ser a parada.",
      },
    },
  },
  render: () => <StepSwap />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Conferir pedido" });
    const body = dialog.querySelector<HTMLElement>('[data-slot="dialog-body"]');
    if (!body) throw new Error("O corpo do diálogo não foi renderizado.");
    await waitFor(() => expect(body).toHaveAttribute("data-scroll-end"));
    await expect(body).not.toHaveAttribute("tabindex");
    await userEvent.click(within(dialog).getByRole("button", { name: "Avançar" }));
    await expect(within(dialog).queryByLabelText("Nota da conferência")).toBeNull();
    await waitFor(() => expect(body).toHaveAttribute("tabindex", "0"));
    await expect(body).toHaveAttribute("data-scroll-end");
  },
});

export const CorpoCurtoSemParada = meta.story({
  name: "Corpo curto sem parada",
  parameters: {
    docs: {
      description: {
        story: "O corpo que não rola não ganha parada de Tab nem papel.",
      },
    },
  },
  render: (args) => (
    <Dialog {...args} trigger={renameTrigger} actions={renameActions}>
      <p className="text-body">Nome curto, cabe na caixa.</p>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    const body = dialog.querySelector<HTMLElement>('[data-slot="dialog-body"]');
    if (!body) throw new Error("O corpo do diálogo não foi renderizado.");
    await expect(body).not.toHaveAttribute("data-scroll-end");
    await expect(body).not.toHaveAttribute("tabindex");
    await expect(body).not.toHaveAttribute("role");
  },
});

export const CorpoLongoNoCelular = meta.story({
  name: "Corpo longo no celular",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "O corpo que rola esmaece a ponta que esconde conteúdo (`data-scroll-start` e `data-scroll-end`): a linha não é cortada seca por trás do rodapé.",
      },
    },
  },
  render: (args) => (
    <Dialog {...args} trigger={renameTrigger} actions={renameActions}>
      <ul className="flex flex-col gap-3 text-body">
        {Array.from({ length: 24 }, (_, index) => (
          <li key={index}>Volume {index + 1} do pedido 2026-0457, conferido na doca.</li>
        ))}
      </ul>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    const body = dialog.querySelector<HTMLElement>('[data-slot="dialog-body"]');
    if (!body) throw new Error("O corpo do diálogo não foi renderizado.");
    await waitFor(() => expect(body).toHaveAttribute("data-scroll-end"));
    await expect(body).not.toHaveAttribute("data-scroll-start");
    // Sem nada focável dentro, o corpo vira a parada de Tab, com papel e nome.
    await expect(body).toHaveAttribute("tabindex", "0");
    await expect(body).toHaveAttribute("role", "region");
    await expect(within(dialog).getByRole("region", { name: "Renomear projeto" })).toBe(body);
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(body).toHaveAttribute("data-scroll-start"));
    await expect(body).not.toHaveAttribute("data-scroll-end");
  },
});

// O fundo de exemplo: um degradê do tom principal que esmaece para baixo.
const orderBackground = (
  <div
    data-testid="fundo"
    className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent"
  />
);

export const FundoETituloEscondidoNoCelular = meta.story({
  name: "Fundo e título escondido no celular",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "`background` desenha atrás do painel inteiro, da alça ao rodapé, no formato dele, e não rola com o corpo. `titleHidden={{ mobile: true }}` deixa o título só para o leitor de tela: sem descrição, o cabeçalho some e o conteúdo sobe até a alça.",
      },
    },
  },
  render: (args) => (
    // Sem descrição: o cabeçalho fica sem nada à vista e some.
    <Dialog
      {...args}
      description={undefined}
      trigger={renameTrigger}
      background={orderBackground}
      titleHidden={{ mobile: true }}
      closable={{ mobile: false }}
    >
      <ul className="flex flex-col gap-3 text-body">
        {Array.from({ length: 24 }, (_, index) => (
          <li key={index}>Volume {index + 1} do pedido 2026-0457, conferido na doca.</li>
        ))}
      </ul>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    // As medidas valem com o sheet parado, não no meio da entrada.
    await waitForRest(dialog);
    const background = within(dialog).getByTestId("fundo");
    const body = dialog.querySelector<HTMLElement>('[data-slot="dialog-body"]');
    const handle = dialog.querySelector<HTMLElement>('[data-slot="dialog-handle"]');
    if (!body || !handle) throw new Error("O sheet não montou o corpo ou a alça.");
    // O fundo cobre o painel desde o topo, sob a alça (dentro do fio de 1px da borda).
    await waitFor(() =>
      expect(
        Math.abs(background.getBoundingClientRect().top - dialog.getBoundingClientRect().top),
      ).toBeLessThanOrEqual(1.5),
    );
    await expect(
      Math.abs(background.getBoundingClientRect().width - dialog.getBoundingClientRect().width),
    ).toBeLessThanOrEqual(2);
    // O título não ocupa lugar: o corpo começa logo abaixo da alça.
    const title = within(dialog).getByRole("heading", { name: "Renomear projeto" });
    await expect(title.getBoundingClientRect().height).toBeLessThanOrEqual(1);
    await expect(
      body.getBoundingClientRect().top - handle.getBoundingClientRect().bottom,
    ).toBeLessThan(16);
    // Rolar o corpo não leva o fundo junto.
    const before = background.getBoundingClientRect().top;
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(body).toHaveAttribute("data-scroll-start"));
    await expect(background.getBoundingClientRect().top).toBe(before);
  },
});

export const FundoNaCaixa = meta.story({
  name: "Fundo na caixa",
  parameters: {
    docs: {
      description: {
        story:
          "Na caixa do desktop, o `background` ocupa a caixa inteira, com o raio dela; o `titleHidden` por breakpoint deixa o título à vista aqui.",
      },
    },
  },
  render: (args) => (
    <Dialog
      {...args}
      trigger={renameTrigger}
      background={orderBackground}
      titleHidden={{ mobile: true }}
    >
      <p className="text-body">O nome aparece na lista de projetos e nos relatórios.</p>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    const background = within(dialog).getByTestId("fundo");
    const box = dialog.getBoundingClientRect();
    const layer = background.getBoundingClientRect();
    // Dentro do fio de 1px da caixa.
    await expect(Math.abs(layer.top - box.top)).toBeLessThanOrEqual(1.5);
    await expect(Math.abs(layer.height - box.height)).toBeLessThanOrEqual(3);
    const title = within(dialog).getByRole("heading", { name: "Renomear projeto" });
    await expect(title.getBoundingClientRect().height).toBeGreaterThan(10);
  },
});

// O "Ver tudo" do conteúdo: só no sheet ainda na altura do conteúdo.
function SeeAll() {
  const { sheet, maximized, setMaximized } = useDialogControls();
  if (!sheet || maximized) return null;
  return (
    <Button variant="text" onClick={() => setMaximized(true)}>
      Ver todos os volumes
    </Button>
  );
}

export const MaximizarPeloConteudo = meta.story({
  name: "Maximizar pelo conteúdo",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          '`useDialogControls()` dá ao conteúdo o estado do sheet: aqui, "Ver todos os volumes" aparece só na altura do conteúdo e maximiza o sheet, como a alça.',
      },
    },
  },
  render: (args) => (
    <Dialog {...args} trigger={renameTrigger}>
      <p className="text-body">Pedido 2026-0457 · 24 volumes conferidos na doca.</p>
      <SeeAll />
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Ver todos os volumes" }));
    await waitFor(() => expect(dialog).toHaveAttribute("data-maximized"));
    await expect(within(dialog).queryByRole("button", { name: "Ver todos os volumes" })).toBeNull();
  },
});

export const DobraNoCelular = meta.story({
  name: "Dobra no celular",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "`<DialogFold />` marca até onde o sheet abre: o resumo fica à vista, e o histórico, já montado embaixo, aparece ao arrastar a alça ou maximizar.",
      },
    },
  },
  render: (args) => (
    <Dialog {...args} description={undefined} trigger={renameTrigger}>
      <p className="text-body" data-testid="resumo">
        Pedido 2026-0457 · 24 volumes · entrega amanhã.
      </p>
      <DialogFold />
      <ul className="flex flex-col gap-3 text-body" data-testid="historico">
        {Array.from({ length: 20 }, (_, index) => (
          <li key={index}>Volume {index + 1} conferido na doca.</li>
        ))}
      </ul>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    // Com movimento, a entrada só desliza: o sheet já nasce na altura da dobra,
    // sem abrir na altura do conteúdo e encolher no caminho.
    const heights = await withMotion(async () => {
      const sampling = sampleSheetHeights(canvasElement.ownerDocument, 600);
      await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
      return sampling;
    });
    await expect(heights.length).toBeGreaterThan(3);
    await expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    const fold = dialog.querySelector<HTMLElement>('[data-slot="dialog-fold"]');
    if (!fold) throw new Error("A dobra não foi montada no sheet.");
    // O sheet para logo abaixo da dobra: o histórico, montado, fica embaixo.
    await waitFor(() =>
      expect(
        Math.abs(dialog.getBoundingClientRect().bottom - fold.getBoundingClientRect().bottom),
      ).toBeLessThan(40),
    );
    await expect(within(dialog).getByTestId("historico")).toBeInTheDocument();
    // Maximizado, o sheet passa da dobra.
    await userEvent.click(within(dialog).getByRole("button", { name: "Tela inteira" }));
    await waitFor(() => expect(dialog).toHaveAttribute("data-maximized"));
    await waitFor(() =>
      expect(
        dialog.getBoundingClientRect().bottom - fold.getBoundingClientRect().bottom,
      ).toBeGreaterThan(100),
    );
  },
});

/** O sheet aberto da story, já parado na altura dele. */
async function openSheet(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const page = within(canvasElement.ownerDocument.body);
  await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
  const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
  await waitForRest(dialog);
  return { dialog, page };
}

/** Passo do dedo por quadro nos gestos abaixo (~1,5 px/ms a 60 Hz). */
const FINGER_STEP = 25;
/** Passo do dedo por quadro no arremesso (~3,6 px/ms a 60 Hz). */
const FLING_STEP = 60;

export const FecharArrastandoNoCelular = meta.story({
  name: "Fechar arrastando no celular",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "Arrastar o sheet para baixo fecha, e a saída continua o gesto: o sheet não salta para fora num quadro nem volta para cima. Maximizado, um arrasto longo da alça fecha de uma vez; o sheet encolhe até a altura do conteúdo e, dali, desliza para fora.",
      },
    },
  },
  render: (args) => (
    <Dialog {...args} trigger={renameTrigger} actions={renameActions}>
      <p className="text-body">Pedido 2026-0457 · 24 volumes · entrega amanhã.</p>
    </Dialog>
  ),
  play: async ({ canvasElement, step }) => {
    await withMotion(async () => {
      await step("pelo corpo, com o dedo, no compacto", async () => {
        const { dialog, page } = await openSheet(canvasElement);
        const body = dialog.querySelector('[data-slot="dialog-body"] p');
        if (!body) throw new Error("O corpo do sheet não foi renderizado.");
        const frames = await dragSheetDown({
          from: body,
          sheet: dialog,
          distance: 200,
          step: FINGER_STEP,
          pointerType: "touch",
        });
        await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
        const motion = releaseMotion(frames);
        // A saída segue no ritmo do dedo, sem saltar para fora num quadro.
        await expect(motion.maxStep).toBeLessThanOrEqual(FINGER_STEP * 3);
        await expect(motion.maxRecoil).toBeLessThanOrEqual(1);
        await expect(motion.reversals).toBe(0);
      });
      await step("arremesso rápido pelo corpo: desliza sem piscar", async () => {
        const { dialog, page } = await openSheet(canvasElement);
        const body = dialog.querySelector('[data-slot="dialog-body"] p');
        if (!body) throw new Error("O corpo do sheet não foi renderizado.");
        // 120 px em três quadros (~3,6 px/ms): abaixo da metade do sheet, fecha
        // pela velocidade.
        const frames = await dragSheetDown({
          from: body,
          sheet: dialog,
          distance: 120,
          step: FLING_STEP,
          pointerType: "touch",
        });
        await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
        const motion = releaseMotion(frames);
        await expect(motion.maxStep).toBeLessThanOrEqual(FLING_STEP * 2);
        await expect(motion.maxRecoil).toBeLessThanOrEqual(1);
        await expect(motion.reversals).toBe(0);
      });
      await step("pela alça, maximizado, até perto do fim da tela, num gesto só", async () => {
        const { dialog, page } = await openSheet(canvasElement);
        const handle = within(dialog).getByRole("button", { name: "Tela inteira" });
        await userEvent.click(handle);
        await waitFor(() => expect(dialog).toHaveAttribute("data-maximized"));
        await waitForRest(dialog);
        const frames = await dragSheetDown({
          from: handle,
          sheet: dialog,
          distance: 780,
          step: FINGER_STEP,
          pointerType: "touch",
        });
        await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
        const motion = releaseMotion(frames);
        await expect(motion.maxStep).toBeLessThanOrEqual(FINGER_STEP * 3);
        await expect(motion.maxRecoil).toBeLessThanOrEqual(1);
        // A altura ao vivo fica até o fim da saída: nada volta a crescer.
        await expect(motion.maxGrowth).toBeLessThanOrEqual(1);
        await expect(motion.reversals).toBe(0);
      });
    });
  },
});

export const AlcaComAreaDeToque = meta.story({
  name: "Alça com área de toque",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "A alça pega o toque numa faixa maior que a visível: um pouco acima dela e uns 24px sobre o topo do conteúdo, por cima do corpo. Puxar ali cresce o sheet, em vez de rolar o corpo.",
      },
    },
  },
  render: Playground.input.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Renomear projeto" }));
    const dialog = await page.findByRole("dialog", { name: "Renomear projeto" });
    const handle = within(dialog).getByRole("button", { name: "Tela inteira" });
    // Medido com o sheet parado: durante a entrada ele ainda está fora da tela.
    await waitForRest(dialog);
    const rect = handle.getBoundingClientRect();
    const doc = canvasElement.ownerDocument;
    // Abaixo da faixa visível, sobre o topo do corpo, o toque ainda é da alça.
    for (const below of [8, 20]) {
      const hit = doc.elementFromPoint(rect.left + rect.width / 2, rect.bottom + below);
      await expect(hit === handle || handle.contains(hit)).toBe(true);
    }
  },
});
