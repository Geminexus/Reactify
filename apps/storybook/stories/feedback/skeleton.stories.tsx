import { useState } from "react";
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
        component: `Lugar do conteúdo enquanto ele carrega.

Sem \`preset\` é o bloco simples: só a forma, decorativo, e quem o usa anuncia o carregamento. Com \`preset\` é o lugar inteiro de uma região: anuncia "Carregando" para o leitor de tela e esconde as formas.

- \`text\`: \`lines\` linhas, a última mais curta.
- \`table\`: cabeçalho e \`rows\` linhas × \`columns\` colunas. Abaixo de 672px de contêiner vira cartões, como a \`DataTable\`.
- \`list\`: \`rows\` itens, com ou sem \`avatar\`.
- \`card\`: título e \`lines\` linhas, com ou sem \`avatar\`.
- \`avatar\`: o círculo de 40px.

**Quando usar**
- Quando se conhece a forma do conteúdo (tabela, lista, cartão): o esqueleto copia essa forma.

**Quando não usar**
- Para ação em andamento: use \`Button loading\`.
- Para tarefa longa com porcentagem: use \`Progress\`.
- Para recarga com dado na tela: mantenha o dado e mostre uma barra (\`Progress\` indeterminado), como a \`DataTable\`.`,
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

export const Bloco = meta.story({
  name: "Bloco simples",
  args: { className: "h-6 w-64" },
  parameters: {
    docs: {
      description: {
        story:
          "Sem `preset`: só a forma, no tamanho que `className` der. Decorativo; quem o usa anuncia o carregamento.",
      },
    },
  },
});

export const Texto = meta.story({
  render: () => (
    <div className="grid w-3xl max-w-full gap-8 sm:grid-cols-2">
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Descrição do produto</h3>
        <Skeleton preset="text" lines={4} />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Observação da fatura</h3>
        <Skeleton preset="text" lines={1} />
      </section>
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

export const Lista = meta.story({
  render: () => (
    <div className="grid w-3xl max-w-full gap-8 sm:grid-cols-2">
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Clientes (com avatar)</h3>
        <Skeleton preset="list" rows={4} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Tarefas (sem avatar)</h3>
        <Skeleton preset="list" rows={6} />
      </section>
    </div>
  ),
});

export const Cartao = meta.story({
  name: "Cartão",
  render: () => (
    <div className="grid w-4xl max-w-full gap-4 sm:grid-cols-3">
      <Skeleton preset="card" avatar lines={2} />
      <Skeleton preset="card" lines={4} />
      <Skeleton preset="card" lines={0} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Perfil de cliente (com avatar), resumo de pedido (quatro linhas) e cartão só de título (`lines={0}`).",
      },
    },
  },
});

export const Avatar = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <Skeleton preset="avatar" />
      <Skeleton className="h-4 w-40" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O preset `avatar` anuncia o carregamento; o traço ao lado é o bloco simples, decorativo.",
      },
    },
  },
});

function Wrapper() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <button
        type="button"
        className="self-start rounded-md border border-border px-3 py-1 text-ui"
        onClick={() => setLoading((current) => !current)}
      >
        {loading ? "Mostrar o pedido" : "Voltar a carregar"}
      </button>
      <Skeleton preset="card" lines={2} loading={loading}>
        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3">
          <h3 className="text-ui font-semibold">Pedido 1042</h3>
          <p className="text-ui text-muted-foreground">
            3 itens, entrega prevista para sexta-feira.
          </p>
        </div>
      </Skeleton>
    </div>
  );
}

export const Envoltorio = meta.story({
  name: "Envoltório",
  render: () => <Wrapper />,
  parameters: {
    docs: {
      description: {
        story:
          "O esqueleto guarda o lugar dos `children`: com `loading` ele desenha o preset; sem, só o conteúdo, sem a região “Carregando”.",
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
