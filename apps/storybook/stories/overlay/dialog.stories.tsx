import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Dialog } from "@geminexus/reactify/components/overlay/dialog/dialog";
import {
  ConfirmOnCloseDemo,
  ControlledDemo,
  CustomDemo,
  CustomerFormDemo,
  CustomerSubmitDemo,
  nameField,
  renameActions,
  renameTrigger,
  saveCustomer,
  TermsDemo,
  WarehouseDemo,
} from "./dialog-examples";
import preview from "../../.storybook/preview";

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
        component: `Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo \`trigger\`, sem estado no app; as ações em função recebem \`{ close }\`. Abaixo de \`md\` vira bottom sheet com alça: arrastar a alça para cima maximiza, para baixo volta ao compacto (se maximizado) ou fecha, e tocar nela alterna maximizar.

**Responsividade**
- Abaixo de 768px de tela (\`md\`): bottom sheet com alça (\`mobile="sheet"\`, padrão) ou a caixa centrada (\`mobile="dialog"\`); com \`fullscreen="mobile"\`, tela cheia.
- A partir de 768px: caixa centrada. A largura máxima de \`size\` vale a partir de 640px (\`sm\`): \`sm\` 384px, \`md\` 448px, \`lg\` 672px.

**Quando usar**
- Tarefa curta que precisa de foco: editar, confirmar, escolher.
- Alteração que não pode se perder sem aviso: \`confirmOnClose\` (o \`FormDialog\` já liga).
- Escolha que não pode ser pulada: \`persistent\` (e \`closable={false}\` para tirar o X).

**Quando não usar**
- Para uma pergunta de sim ou não destrutiva: use \`confirm()\` ou a \`Confirmation\`.
- Para conteúdo longo ou navegável: faça uma página.`,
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

export const Controlado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Com o par `open`/`onOpenChange`, o app decide quando abrir: aqui, um diálogo só serve a lista inteira e mostra o pedido escolhido.",
      },
    },
  },
  render: (args) => <ControlledDemo {...args} />,
});

export const Celular = meta.story({
  name: "Celular (sheet)",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "Bottom sheet na altura do conteúdo. A alça é um botão: tocar (ou Enter) alterna a tela inteira, o sheet segue o dedo: arrastar para cima maximiza; para baixo volta ao compacto (se maximizado) ou fecha. O rodapé fica acima da barra de gestos.",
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

export const TelaCheiaCelular = meta.story({
  name: "Tela cheia no celular",
  globals: phone,
  args: { fullscreen: "mobile" },
  parameters: {
    docs: {
      description: {
        story:
          'Com `fullscreen="mobile"`, o celular abre em tela cheia e o desktop, centrado. O topo e o fundo descem para fora do entalhe e da barra de gestos (área segura do aparelho), sem perder o recuo de sempre.',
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
          "Com `onSubmit`, corpo e rodapé viram um `<form>`: Enter num campo envia uma vez, sem recarregar a página, e o `close()` do segundo argumento fecha depois de salvar. O Cancelar fecha sem perguntar; o X e o Esc perguntam.",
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
        story:
          "Esc, clique fora e arrastar para baixo não fecham: o diálogo pulsa para avisar (com movimento reduzido, não pulsa: o anel do popup se reforça). O X e os botões fecham.",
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
        story:
          'O diálogo abre com o nome já alterado e ainda não salvo: Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". O Cancelar e o Salvar fecham direto pelo `close()`.',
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
