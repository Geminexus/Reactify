import { Skeleton, skeletonParts } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import blocoSimples from "../../../examples/skeleton/bloco-simples.example.tsx?raw";
import entregas from "../../../examples/skeleton/entregas.ts?raw";
import entregasDoDia from "../../../examples/skeleton/entregas-do-dia.example.tsx?raw";
import envoltorio from "../../../examples/skeleton/envoltorio.example.tsx?raw";
import presets from "../../../examples/skeleton/presets.example.tsx?raw";
import tabela from "../../../examples/skeleton/tabela.example.tsx?raw";
import variosBlocos from "../../../examples/skeleton/varios-blocos.example.tsx?raw";

type Preset = "list" | "card" | "text" | "table" | "avatar";

// O Uso desenha o preset escolhido numa largura de conteúdo; só `list` e
// `card` levam o avatar.
function SkeletonDoPreset({ preset, avatar }: { preset: Preset; avatar?: boolean }) {
  return (
    <div className="w-80 max-w-full">
      {preset === "list" || preset === "card" ? (
        <Skeleton preset={preset} avatar={avatar} />
      ) : (
        <Skeleton preset={preset} />
      )}
    </div>
  );
}

export default defineComponentDoc({
  name: "Skeleton",
  slug: "skeleton",
  category: "feedback",
  summary:
    "O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela ou avatar.",
  thumbnail: (
    <div className="w-80">
      <Skeleton preset="card" avatar lines={2} />
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: SkeletonDoPreset,
    controls: [
      {
        prop: "preset",
        kind: "segment",
        options: ["list", "card", "text", "table", "avatar"],
        initial: "list",
      },
      { prop: "avatar", kind: "switch", label: "avatar (list e card)" },
    ],
  },
  api: ["Skeleton"],
  anatomy: {
    parts: skeletonParts,
    labels: { block: "Forma que pulsa" },
    render: (classNames) => (
      <div className="w-72">
        <Skeleton preset="card" avatar lines={2} classNames={classNames} />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Presets",
        text: "Com `preset`, o esqueleto é o lugar de uma região inteira e anuncia “Carregando” ao leitor de tela. `text` e `card` contam `lines`; `list` conta `rows`; `list` e `card` aceitam `avatar`.",
        example: exampleRef("skeleton-presets", { "presets.tsx": presets }),
      },
      {
        title: "Tabela com as colunas reais",
        text: 'Em `columns`, a descrição das colunas da tabela (cabeçalho e largura) dá ao esqueleto a forma dela; `align: "end"` encosta o traço à direita e `height` dá a altura de um controle. Abaixo do `cardBelow` (padrão `md`, 768px de contêiner), vira cartões, como a `DataTable`; a `density` aceita valor por breakpoint.',
        example: exampleRef("skeleton-tabela", { "tabela.tsx": tabela }, "wide"),
      },
      {
        title: "Envoltório",
        text: "Com `children`, o preset guarda o lugar do conteúdo: com `loading`, desenha o esqueleto; sem, só o conteúdo, sem a região que anuncia.",
        example: exampleRef("skeleton-envoltorio", { "envoltorio.tsx": envoltorio }),
      },
      {
        title: "Bloco simples",
        text: 'Sem `preset`, é só a forma, no tamanho do `className`, e decorativa: quem a usa anuncia o carregamento (aqui, a região com `role="status"`).',
        example: exampleRef("skeleton-bloco-simples", { "bloco-simples.tsx": blocoSimples }),
      },
      {
        title: "Vários blocos iguais",
        text: "No bloco simples, `count` desenha a mesma forma várias vezes, como irmãos: os seis cartões de uma grade, as linhas de uma lista própria. O contêiner de fora dá as colunas e o espaço entre eles.",
        example: exampleRef("skeleton-varios-blocos", { "varios-blocos.tsx": variosBlocos }),
      },
    ],
    examples: [
      {
        title: "Carregamento de uma lista",
        text: "As entregas do dia chegam depois de 1,5 s; até lá, quatro itens de esqueleto no lugar delas. Clique em Recarregar. A `List` e a `DataTable` já trazem o esqueleto pelo `loading` delas; o preset serve à lista que o app desenha.",
        example: exampleRef("skeleton-entregas-do-dia", {
          "entregas-do-dia.tsx": entregasDoDia,
          "entregas.ts": entregas,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      'O preset é uma região `role="status"` com o nome “Carregando”; um `aria-label` próprio (“Carregando entregas”) troca o nome. As formas ficam fora do leitor de tela.',
      "O bloco simples não anuncia nada: ponha-o numa região que anuncie.",
    ],
  },
  related: ["QueryState", "Progress"],
  whenToUse:
    "Use quando se conhece a forma do conteúdo que vem: o esqueleto copia essa forma, e a tela não salta quando ele chega.\n\n- Para a ação em andamento de um botão, use o `loading` do **Button**.\n- Para uma tarefa longa com porcentagem, use o **Progress**.\n- Para uma busca com vazio e erro, o **QueryState** já desenha o esqueleto.",
});
