import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "../../actions/button/button";
import { Dialog } from "./dialog";
import preview from "../../../../.storybook/preview";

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

/** Guarda o que foi digitado: com alteração, fechar sem o Cancelar pergunta. */
function ConfirmOnCloseDemo(props: React.ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Reforma da loja");
  const [saved, setSaved] = useState(name);
  return (
    <>
      <Button
        variant="flat"
        color="primary"
        onClick={() => {
          setName(saved);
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
          'Mude o nome e tente fechar: Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". O Cancelar e o Salvar fecham direto.',
      },
    },
  },
  render: (args) => <ConfirmOnCloseDemo {...args} />,
});

export const ConfirmarAoFecharNoCelular = meta.story({
  name: "Confirmar ao fechar no celular",
  globals: phone,
  render: (args) => <ConfirmOnCloseDemo {...args} />,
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
