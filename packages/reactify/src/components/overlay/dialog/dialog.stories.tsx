import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import type { ClassNames } from "../../../lib/customization";
import { KitDefaults } from "../../../lib/kit-defaults";
import { Button } from "../../actions/button/button";
import { Dialog, type DialogPart } from "./dialog";
import preview from "../../../../../../apps/docs/.storybook/preview";

const phone = { viewport: { value: "celular", isRotated: false } };

const meta = preview.meta({
  title: "Overlay/Dialog",
  component: Dialog,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Renomear projeto",
    description: "O nome aparece nas tarefas e nos relatórios.",
    size: "md",
    fullscreen: false,
    mobile: "sheet",
    persistent: false,
    busy: false,
    role: "dialog",
  },
  argTypes: {
    open: { control: "boolean", description: "Estado controlado." },
    onOpenChange: { action: "onOpenChange" },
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
      description: 'Tela cheia em qualquer tamanho (`true`) ou só no celular (`"mobile"`).',
    },
    mobile: {
      control: "inline-radio",
      options: ["sheet", "dialog"],
      table: { defaultValue: { summary: "sheet" } },
      description:
        "Forma abaixo de `md`: bottom sheet com alça (`sheet`) ou a caixa centrada (`dialog`).",
    },
    persistent: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        "Esc, clique fora e arrastar para baixo não fecham; o diálogo pulsa. Fecha só por botão.",
    },
    busy: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        "Trabalho em andamento (um envio): nenhuma via fecha nem pergunta. O X fica desabilitado; Esc, clique fora, o gesto e a alça pulsam. Só o fechar programático do app fecha.",
    },
    role: {
      control: "inline-radio",
      options: ["dialog", "alertdialog"],
      table: { defaultValue: { summary: "dialog" } },
      description:
        'Papel do popup. `"alertdialog"` é das confirmações do próprio kit (`confirm()` e "Descartar alterações?").',
    },
    actions: { control: false, description: "Ações do rodapé; o botão principal é o último." },
    children: { control: false, description: "Corpo; rola quando passa da altura." },
    confirmOnClose: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description:
        'Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". Aceita função, lida na hora de fechar. O Cancelar e o fechar programático não perguntam.',
    },
    className: {
      control: false,
      description:
        "Classes extras no popup (a caixa ou o sheet). A largura da caixa vem com `sm:`: troque-a com o mesmo prefixo (`sm:max-w-xl`).",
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
        component: `Diálogo modal com título, corpo que rola e rodapé de ações. Abaixo de \`md\` vira bottom sheet com alça: arrastar a alça para cima maximiza, para baixo volta ao compacto (se maximizado) ou fecha, e tocar nela alterna maximizar.

**Responsividade**
- Abaixo de 768px de tela (\`md\`): bottom sheet com alça (\`mobile="sheet"\`, padrão) ou a caixa centrada (\`mobile="dialog"\`); com \`fullscreen="mobile"\`, tela cheia.
- A partir de 768px: caixa centrada. A largura máxima de \`size\` vale a partir de 640px (\`sm\`): \`sm\` 384px, \`md\` 448px, \`lg\` 672px.

**Quando usar**
- Tarefa curta que precisa de foco: editar, confirmar, escolher.
- Alteração que não pode se perder sem aviso: \`confirmOnClose\` (o \`FormDialog\` já liga).
- Escolha que não pode ser pulada: \`persistent\`.

**Quando não usar**
- Para uma pergunta de sim ou não destrutiva: use \`confirm()\`.
- Para conteúdo longo ou navegável: faça uma página.`,
      },
    },
  },
});

function Demo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        Renomear projeto
      </Button>
      <Dialog {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}

const nameField = (
  <input
    aria-label="Nome do projeto"
    defaultValue="Reforma da loja"
    className="h-11 w-full rounded-md border border-input bg-background px-3 text-body"
  />
);

const saveAction = (
  <Button variant="flat" color="primary">
    Salvar nome
  </Button>
);

export const Playground = meta.story({
  render: (args) => (
    <Demo {...args} actions={saveAction}>
      {nameField}
    </Demo>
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
          "Bottom sheet na altura do conteúdo. A alça é um botão: tocar (ou Enter) alterna a tela inteira, o sheet segue o dedo: arrastar para cima maximiza; para baixo volta ao compacto (se maximizado) ou fecha.",
      },
    },
  },
  render: Playground.input.render,
});

export const CelularComoDialog = meta.story({
  name: "Celular como dialog",
  globals: phone,
  args: { mobile: "dialog" },
  render: Playground.input.render,
});

export const TelaCheia = meta.story({
  name: "Tela cheia",
  args: { fullscreen: true },
  render: Playground.input.render,
});

export const TelaCheiaSoNoCelular = meta.story({
  name: "Tela cheia só no celular",
  globals: phone,
  args: { fullscreen: "mobile" },
  parameters: {
    docs: {
      description: {
        story: 'Com `fullscreen="mobile"`, o celular abre em tela cheia e o desktop, centrado.',
      },
    },
  },
  render: Playground.input.render,
});

function PersistentDemo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        Aceitar os termos
      </Button>
      <Dialog
        {...props}
        open={open}
        onOpenChange={setOpen}
        persistent
        title="Termos de uso do espaço"
        description="Para continuar, aceite os termos ou saia do espaço."
        actions={
          <>
            <Button variant="outlined" color="neutral" onClick={() => setOpen(false)}>
              Sair do espaço
            </Button>
            <Button variant="flat" color="primary" onClick={() => setOpen(false)}>
              Aceitar
            </Button>
          </>
        }
      >
        <p className="text-body">
          Os projetos deste espaço guardam o histórico de alterações por 90 dias para auditoria.
        </p>
      </Dialog>
    </>
  );
}

export const Persistente = meta.story({
  args: { persistent: true },
  parameters: {
    docs: {
      description: {
        story:
          "Esc, clique fora e arrastar para baixo não fecham: o diálogo pulsa para avisar (com movimento reduzido, não pulsa: o anel do popup se reforça). Os botões fecham.",
      },
    },
  },
  render: (args) => <PersistentDemo {...args} />,
});

export const PersistenteNoCelular = meta.story({
  name: "Persistente no celular",
  globals: phone,
  args: { persistent: true },
  render: (args) => <PersistentDemo {...args} />,
});

/** Nomes do exemplo: o rascunho abre sempre com um diferente do salvo. */
const projectNames = ["Reforma da loja", "Reforma da loja do centro"];

/**
 * Guarda o que foi digitado: com alteração, fechar sem o Cancelar pergunta. O
 * rascunho já abre alterado, então a pergunta aparece na primeira tentativa de
 * fechar; sem isso, quem fecha sem editar vê o diálogo fechar direto e acha
 * que o `confirmOnClose` não funciona.
 */
function ConfirmOnCloseDemo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(projectNames[0]);
  const [name, setName] = useState(saved);
  return (
    <>
      <Button
        variant="flat"
        color="primary"
        onClick={() => {
          setName(projectNames.find((candidate) => candidate !== saved) ?? projectNames[0]);
          setOpen(true);
        }}
      >
        Renomear projeto
      </Button>
      <Dialog
        {...props}
        open={open}
        onOpenChange={setOpen}
        confirmOnClose={() => name !== saved}
        actions={
          <>
            <Button variant="outlined" color="neutral" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="flat"
              color="primary"
              onClick={() => {
                setSaved(name);
                setOpen(false);
              }}
            >
              Salvar nome
            </Button>
          </>
        }
      >
        <input
          aria-label="Nome do projeto"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-body"
        />
        <p className="mt-2 text-caption text-muted-foreground">
          O nome ainda não foi salvo: Esc, clique fora e o X perguntam antes de descartar.
        </p>
      </Dialog>
    </>
  );
}

export const ConfirmarAoFechar = meta.story({
  name: "Confirmar ao fechar",
  parameters: {
    docs: {
      description: {
        story:
          'O diálogo abre com o nome já alterado e ainda não salvo: Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". O Cancelar e o Salvar fecham direto.',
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
  },
});

export const ConfirmarAoFecharNoCelular = meta.story({
  name: "Confirmar ao fechar no celular",
  globals: phone,
  render: (args) => <ConfirmOnCloseDemo {...args} />,
});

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

function CustomDemo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        Editar endereço de entrega
      </Button>
      <Dialog
        {...props}
        open={open}
        onOpenChange={setOpen}
        title="Endereço de entrega"
        description="Vale para o pedido 4821 e para as próximas compras deste cliente."
        classNames={customClassNames}
        actions={
          <>
            <Button variant="outlined" color="neutral" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button variant="flat" color="primary" onClick={() => setOpen(false)}>
              Salvar endereço
            </Button>
          </>
        }
      >
        <input
          aria-label="Rua e número"
          defaultValue="Rua das Laranjeiras, 120"
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-body"
        />
      </Dialog>
    </>
  );
}

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`backdrop`, `header`, `title`, `description`, `body`, `footer`, `close` e `handle`, listadas em `dialogParts`), somadas às do kit: o fundo escurece, cabeçalho e rodapé ganham fio, o título fica em negrito e o X, redondo. A alça (`handle`) só existe no sheet do celular. O popup segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Dialog`), inclusive no `FormDialog`; no conflito, vence a da instância, e `classNames.close` vence o `className` dos padrões do `Button`.",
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

function CustomerFormDemo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        Cadastrar cliente
      </Button>
      <KitDefaults value={customerDiscard}>
        <Dialog
          {...props}
          open={open}
          onOpenChange={setOpen}
          title="Novo cliente"
          description="Os dados ficam no cadastro e aparecem nos próximos pedidos."
          confirmOnClose
          actions={
            <>
              <Button variant="outlined" color="neutral" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button variant="flat" color="primary" onClick={() => setOpen(false)}>
                Salvar cliente
              </Button>
            </>
          }
        >
          <input
            aria-label="Nome do cliente"
            defaultValue="Mercearia Boa Vista"
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-body"
          />
        </Dialog>
      </KitDefaults>
    </>
  );
}

export const DescartarCustomizado = meta.story({
  name: "Descartar customizado",
  parameters: {
    docs: {
      description: {
        story:
          'O "Descartar alterações?" é a confirmação do kit (`Confirmation`, `kind="discard"`). Para customizá-lo só num diálogo, envolva o `Dialog` num `KitDefaults` com a chave `Confirmation`: aqui a pergunta e a descrição vêm de `slots`, o botão de confirmar embrulha o rótulo padrão ("Descartar cadastro") e o Continuar editando fica em negrito. O Dialog não ganha prop nova; fora desse `KitDefaults`, vale o padrão.',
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
    <Demo
      {...args}
      title="Renomear o projeto de conferência de notas fiscais eletrônicas de fornecedores internacionais"
      description="O nome novo aparece em todas as tarefas, nos documentos anexados a este projeto e nos relatórios mensais de custo."
      actions={saveAction}
    >
      <p className="text-body">
        {Array.from(
          { length: 12 },
          () => "Linha de conteúdo longo para testar a rolagem do corpo.",
        ).join(" ")}
      </p>
    </Demo>
  ),
});
