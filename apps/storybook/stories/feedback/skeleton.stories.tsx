import { expect } from "storybook/test";

import { ListItem } from "@geminexus/reactify/components/data/list/list-item";
import {
  Skeleton,
  type SkeletonProps,
} from "@geminexus/reactify/components/feedback/skeleton/skeleton";
import preview from "../../.storybook/preview";

/**
 * As props de cada `preset` vivem em membros diferentes da união: os controles
 * listam todas, e cada uma vale só no preset dela.
 */
type PresetControls = Partial<
  Pick<Extract<SkeletonProps, { preset: "table" }>, "rows" | "columns" | "density"> &
    Pick<Extract<SkeletonProps, { preset: "card" }>, "lines" | "avatar" | "loading">
>;

const meta = preview.type<{ args: PresetControls }>().meta({
  title: "Feedback/Skeleton",
  component: Skeleton,
  argTypes: {
    className: {
      control: "text",
      description:
        "Sem `preset`, o tamanho do bloco (largura e altura); com `preset`, classes da região.",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte, somadas às do kit: `block`, cada forma que pulsa (`skeletonParts`).",
    },
    preset: {
      control: "select",
      options: ["text", "table", "list", "card", "avatar"],
      description:
        "Forma pronta de uma região que carrega. Vazio (sem `preset`), é o bloco simples e decorativo.",
    },
    lines: { control: "number", description: "Linhas de texto (`text` e `card`)." },
    rows: { control: "number", description: "Linhas da tabela ou itens da lista." },
    columns: {
      control: "object",
      description:
        "Tabela: quantidade de colunas ou a descrição das colunas reais (`header`, `width`, `height`, `align`, `shrink`).",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description:
        "Respiro de `table` (o da `DataTable`), `list` (o do `ListItem`) e `card` (o do `Card`): a altura bate com a real.",
    },
    avatar: { control: "boolean", description: "Círculo à esquerda (`list` e `card`)." },
    loading: {
      control: "boolean",
      description:
        "Com `children`: `false` desenha só o conteúdo, sem a região “Carregando”; `true` (padrão) desenha o preset.",
    },
    "aria-label": {
      control: "text",
      description: "Nome do carregamento nos presets; sem ele, “Carregando”.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Lugar do conteúdo enquanto ele carrega: o bloco simples ou um preset que anuncia o carregamento.",
      },
    },
  },
});

export const Playground = meta.story({
  args: { preset: "text", lines: 3 },
  // Largura explícita: no quadro centrado, o preset encolheria até sumir.
  decorators: [
    (Story) => (
      <div className="w-3xl max-w-full">
        <Story />
      </div>
    ),
  ],
});

/** Os presets e o bloco simples, lado a lado. */
export const Variantes = meta.story({
  render: () => (
    <div className="grid w-4xl max-w-full gap-8 sm:grid-cols-2">
      <Skeleton preset="text" lines={4} />
      <Skeleton preset="list" rows={3} avatar />
      <Skeleton preset="card" lines={2} avatar />
      <div className="flex items-center gap-3">
        <Skeleton preset="avatar" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
  ),
});

export const Tabela = meta.story({
  render: () => (
    <div className="flex w-4xl max-w-full flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">
          Com as colunas reais (cabeçalho e largura)
        </h3>
        <Skeleton
          preset="table"
          rows={5}
          columns={[
            { header: "Fatura", width: "6rem" },
            { header: "Cliente", width: "12rem" },
            { header: "Vencimento", width: "6.5rem" },
            { header: "Valor", width: "5rem", align: "end" },
            { header: "Situação", width: "6rem" },
          ]}
        />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">
          Só pela quantidade (3 linhas × 4 colunas)
        </h3>
        <Skeleton preset="table" rows={3} columns={4} />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">
          Tarefas, densidade compacta, com coluna de ações
        </h3>
        <Skeleton
          preset="table"
          rows={4}
          density="compact"
          aria-label="Carregando tarefas"
          columns={[
            { header: "Tarefa", width: "14rem" },
            { header: "Responsável", width: "8rem" },
            { header: "Prazo", width: "6.5rem" },
            { width: "2.25rem", height: "2.25rem", align: "end", shrink: true },
          ]}
        />
      </section>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com a descrição das colunas, o cabeçalho é o texto real e cada coluna tem a largura do seu traço; `align: "end"` encosta à direita e não varia por linha (número, ações); `height` dá a altura de um controle (o botão de ações) e `density` o respiro da linha, como na `DataTable`. Um `aria-label` próprio (“Carregando tarefas”) troca o nome do carregamento. Abaixo de 672px de contêiner, a tabela vira cartões.',
      },
    },
  },
});

export const TabelaCelular = meta.story({
  name: "Tabela no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    // Largura explícita: o preset `table` é contêiner de consulta e não dá largura ao pai encolhido.
    <div className="w-[358px] max-w-full">
      <Skeleton preset="table" rows={4} columns={5} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "No contêiner abaixo de 672px a tabela vira cartões: título e duas linhas.",
      },
    },
  },
});

const listDensities = ["compact", "default", "comfortable"] as const;

export const AlturaDoItem = meta.story({
  name: "Altura do item de lista",
  render: () => (
    <div className="flex w-80 max-w-full flex-col gap-4">
      {listDensities.map((density) => (
        <div key={density} className="flex flex-col gap-1" data-density-case={density}>
          <h3 className="text-meta font-semibold text-muted-foreground">{density}</h3>
          <Skeleton preset="list" rows={1} density={density} />
          <ListItem
            title="Pedido 1042"
            description="3 itens, entrega na sexta-feira"
            density={density}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    // O item do esqueleto tem a altura do `ListItem` real, nas três densidades.
    for (const density of listDensities) {
      const group = canvasElement.querySelector(`[data-density-case=${density}]`)!;
      const skeleton = group.querySelector("[role=status]")!;
      const item = group.querySelector("[data-slot=list-item]")!;
      expect(skeleton.getBoundingClientRect().height).toBe(item.getBoundingClientRect().height);
    }
  },
  parameters: {
    docs: {
      description: {
        story:
          "Esqueleto de uma linha acima do `ListItem` real, em cada densidade: as alturas batem.",
      },
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    <div className="flex w-[358px] max-w-full flex-col gap-6">
      <Skeleton preset="card" avatar lines={2} />
      <Skeleton preset="list" rows={3} avatar />
      <Skeleton preset="text" lines={3} />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames.block` (`skeletonParts`) vai em cada forma que pulsa, somado às classes do kit: aqui as formas ficam mais claras e sem pulsar. O `className` é a região, que ganha um contorno. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Skeleton`); no conflito, vence a da instância.",
      },
    },
  },
  render: () => (
    <Skeleton
      preset="card"
      avatar
      lines={3}
      aria-label="Carregando cliente"
      className="max-w-sm rounded-xl ring-1 ring-border"
      classNames={{ block: "animate-none bg-muted/60" }}
    />
  ),
});
