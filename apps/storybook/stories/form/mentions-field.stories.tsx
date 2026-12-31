import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Avatar } from "@geminexus/reactify/components/content/avatar/avatar";
import { MentionsField } from "@geminexus/reactify/components/form/fields/mentions-field";
import type { FieldOption } from "@geminexus/reactify/components/form/field-types";
import preview from "../../.storybook/preview";

const person = (value: string, label: string, description: string): FieldOption => ({
  value,
  label,
  description,
  icon: <Avatar name={label} size="sm" alt="" />,
});

const team = [
  person("ana", "Ana Lima", "Financeiro"),
  person("andre", "André Souza", "Estoque"),
  person("bruno", "Bruno Costa", "Entregas"),
  person("carla", "Carla Mendonça", "Atendimento"),
  person("diego", "Diego Ferraz", "Compras"),
];

const orders: FieldOption[] = [
  { value: 1042, label: "Pedido 1042", description: "Mercearia Aurora, 3 itens" },
  { value: 1043, label: "Pedido 1043", description: "Padaria do Largo, 12 itens" },
  { value: 1044, label: "Pedido 1044", description: "Empório Central, 1 item" },
];

const meta = preview.meta({
  title: "Formulário/Campos/Menções",
  component: MentionsField,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Comentário",
    placeholder: "Escreva um comentário; use @ para chamar alguém",
    hint: "",
    options: team,
    rows: 3,
    maxRows: 8,
    clearable: false,
    readonly: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "Rótulo do campo." },
    placeholder: { control: "text", description: "Texto do campo vazio." },
    hint: { control: "text", description: "Ajuda sob o campo; no desabilitado, o motivo." },
    options: { control: false, description: "As sugestões do `@`: opções, textos ou função." },
    triggers: { control: false, description: "As sugestões de cada gatilho (`@`, `#`…)." },
    rows: { control: "number", description: "Altura mínima, em linhas." },
    maxRows: { control: "number", description: "Altura máxima; o texto rola depois dela." },
    counter: { control: "number", description: "Contador de caracteres do texto à vista." },
    clearable: { control: "boolean", description: "Botão Limpar com texto no campo." },
    readonly: { control: "boolean", description: "Texto visível e focável, sem edição." },
    disabled: { control: "boolean", description: "Fora do Tab; diga o motivo na `hint`." },
    onChange: { description: "O texto, com cada menção no formato `@[Rótulo](valor)`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Texto longo com menções: o gatilho abre a lista junto ao texto, e escolher escreve a menção.",
      },
    },
  },
});

export const Playground = meta.story({
  args: { defaultValue: "Oi, @[Ana Lima](ana), pode conferir o #1042?" },
});

export const MencionarPeloTeclado = meta.story({
  name: "Mencionar pelo teclado",
  parameters: {
    docs: {
      description: {
        story:
          "Digitar `@` e o começo do nome filtra a lista; as setas andam, Enter escolhe e o Backspace apaga a menção inteira.",
      },
    },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const field = canvas.getByRole("textbox", { name: "Comentário" });
    await userEvent.type(field, "Falar com @an");
    // A lista mora num portal, presa ao gatilho.
    const list = await body.findByRole("listbox", { name: "Sugestões de menção" });
    await expect(within(list).getAllByRole("option")).toHaveLength(2);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(field).toHaveValue("Falar com @André Souza ");
    await expect(args.onChange).toHaveBeenLastCalledWith("Falar com @[André Souza](andre) ");
    await waitFor(() => expect(body.queryByRole("listbox")).not.toBeInTheDocument());
    // O foco não saiu do texto.
    await expect(field).toHaveFocus();
    await userEvent.keyboard("{Backspace}{Backspace}");
    await expect(field).toHaveValue("Falar com ");
  },
});

export const PessoaEPedido = meta.story({
  name: "Pessoa e pedido",
  args: {
    triggers: { "#": orders },
    defaultValue: "@[Bruno Costa](bruno), o #[Pedido 1042](1042) saiu sem a nota.",
    hint: "@ chama uma pessoa; # cita um pedido",
  },
  parameters: {
    docs: {
      description: { story: "Dois gatilhos, cada um com as próprias sugestões." },
    },
  },
});

export const NoCelular = meta.story({
  name: "No celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    defaultValue:
      "Pessoal, o caminhão da rota Norte atrasou e a entrega da Mercearia Aurora fica para amanhã cedo. ",
  },
  parameters: {
    docs: {
      description: { story: "Em 390, a lista fica dentro da tela, presa ao gatilho." },
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const field = canvas.getByRole("textbox", { name: "Comentário" });
    await userEvent.type(field, "@c");
    const list = await body.findByRole("listbox");
    const box = list.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(
      canvasElement.ownerDocument.documentElement.clientWidth,
    );
  },
});

export const SomenteLeitura = meta.story({
  name: "Somente leitura",
  args: {
    readonly: true,
    defaultValue: "@[Carla Mendonça](carla) avisou o cliente do #1043.",
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` no realce da menção, na lista e em cada sugestão." },
    },
  },
  args: {
    defaultValue: "Com @[Diego Ferraz](diego) no fechamento.",
    classNames: {
      mention:
        "bg-primary/15 shadow-[0_0_0_2px_color-mix(in_oklab,var(--color-primary)_15%,transparent)]",
      popup: "w-72",
      option: "rounded-md",
    },
  },
});
