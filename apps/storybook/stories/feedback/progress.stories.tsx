import { expect, within } from "storybook/test";

import { Progress } from "@geminexus/reactify/components/feedback/progress/progress";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Progress",
  component: Progress,
  args: { label: "Importando pedidos", value: 40, showValue: true, type: "linear" },
  argTypes: {
    label: {
      control: "text",
      description:
        "O que está andando; é o nome acessível. Sem ele, o nome é “Carregando” e o rótulo fica oculto.",
    },
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "De 0 a `max`; ausente é indeterminado.",
    },
    max: {
      control: "number",
      description: "Valor que fecha a tarefa.",
      table: { defaultValue: { summary: "100" } },
    },
    formatValue: {
      control: false,
      description: 'Texto do valor, mostrado e anunciado: `(3, 18) => "3 de 18 arquivos"`.',
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description:
        "`sm`, `md` ou `lg`, ou um número em px. No anel é o diâmetro (32, 56, 80); na barra, a altura do trilho (4, 6, 10).",
      table: { defaultValue: { summary: "md" } },
    },
    type: {
      control: "inline-radio",
      options: ["linear", "circular"],
      description: "`linear` (barra, padrão) ou `circular` (anel).",
    },
    showValue: {
      control: "boolean",
      description: "Mostra a porcentagem: ao lado do rótulo ou no centro do anel.",
    },
    hideLabel: {
      control: "boolean",
      description: "Rótulo só para leitor de tela, quando o lugar já diz o que carrega.",
    },
    color: {
      control: "text",
      description: "Tom do kit ou cor CSS livre. Padrão `progress` (índigo de andamento).",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte, somadas às do kit: `label`, `track`, `indicator` e `value` (`progressParts`). A raiz fica no `className`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Progresso de uma tarefa longa, em barra ou em anel, com valor ou indeterminado.",
      },
    },
  },
});

export const Playground = meta.story({
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
});

export const Linear = meta.story({
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Importando pedidos" value={40} />
      <Progress label="Exportando faturas de março" value={100} />
      <Progress label="Conferindo estoque" value={8} showValue={false} />
      <Progress label="Gerando relatório de vendas" />
    </div>
  ),
});

export const Circular = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <Progress type="circular" label="Sincronizando clientes" value={40} />
      <Progress type="circular" label="Backup concluído" value={100} />
      <Progress type="circular" label="Calculando frete" />
      <Progress type="circular" label="Enviando catálogo" value={65} hideLabel />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "O último esconde o rótulo: o leitor de tela ainda ouve “Enviando catálogo”.",
      },
    },
  },
});

export const Tamanhos = meta.story({
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex items-center gap-6" data-testid="rings">
        <Progress type="circular" size="sm" label="Pequeno" value={40} />
        <Progress type="circular" size="md" label="Médio" value={40} />
        <Progress type="circular" size="lg" label="Grande" value={40} />
        <Progress type="circular" size={44} label="44px" value={40} showValue={false} />
      </div>
      <div className="flex flex-col gap-4" data-testid="bars">
        <Progress size="sm" label="Pequeno" value={40} />
        <Progress size="md" label="Médio" value={40} />
        <Progress size="lg" label="Grande" value={40} />
        <Progress size={14} label="14px" value={40} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // A altura do trilho vem do tamanho: 4, 6 e 10px, e o número em px.
    const tracks = within(canvasElement.querySelector<HTMLElement>("[data-testid=bars]")!)
      .getAllByRole("progressbar")
      .map(
        (bar) => bar.querySelector("[data-slot=progress-track]")!.getBoundingClientRect().height,
      );
    expect(tracks).toEqual([4, 6, 10, 14]);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Anel de 32, 56 e 80px e trilho de 4, 6 e 10px; um número vale em px. O traço do anel cresce junto com o diâmetro. O anel abaixo de 56px não mostra o valor.",
      },
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  render: Linear.input.render,
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`label`, `track`, `indicator` e `value`, listadas em `progressParts`), somadas às do kit: o rótulo em negrito, a porcentagem em destaque, o trilho mais grosso e o traço arredondado. No anel, `track` e `indicator` são os dois círculos. A raiz segue no `className`. As mesmas chaves valem nos padrões (chave `Progress`); no conflito, vence a da instância.",
      },
    },
  },
  args: {
    label: "Importando clientes",
    value: 65,
    className: "max-w-sm",
    classNames: {
      label: "font-semibold",
      value: "font-semibold text-foreground",
      track: "h-3",
      indicator: "rounded-full",
    },
  },
});
