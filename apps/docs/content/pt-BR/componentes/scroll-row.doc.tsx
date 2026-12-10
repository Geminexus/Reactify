import {
  Chip,
  ScrollRow,
  ScrollRowItem,
  scrollRowParts,
  type ScrollRowProps,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import capas from "../../../examples/scroll-row/capas.example.tsx?raw";
import categorias from "../../../examples/scroll-row/categorias.example.tsx?raw";
import produtos from "../../../examples/scroll-row/produtos.ts?raw";

const categoriasDoUso = [
  "Todas",
  "Cozinha",
  "Decoração",
  "Iluminação",
  "Acessórios",
  "Móveis",
  "Roupa de cama e banho",
  "Jardim",
  "Papelaria",
];

// O Uso desenha uma fileira de chips com seleção; o código mostra o `map`.
function FileiraDoUso(props: Omit<ScrollRowProps, "children">) {
  return (
    <ScrollRow {...props} label="Categorias" defaultValue="Todas" className="w-full max-w-md">
      {categoriasDoUso.map((nome) => (
        <ScrollRowItem key={nome} value={nome}>
          {({ selected, select }) => (
            <Chip selected={selected} onClick={select}>
              {nome}
            </Chip>
          )}
        </ScrollRowItem>
      ))}
    </ScrollRow>
  );
}

function FileiraDaMiniatura({ classNames }: { classNames?: ScrollRowProps["classNames"] }) {
  return (
    <ScrollRow
      label="Categorias"
      defaultValue="Cozinha"
      arrows="always"
      className="w-[22rem]"
      classNames={classNames}
    >
      {categoriasDoUso.slice(0, 6).map((nome) => (
        <ScrollRowItem key={nome} value={nome}>
          {({ selected, select }) => (
            <Chip selected={selected} onClick={select}>
              {nome}
            </Chip>
          )}
        </ScrollRowItem>
      ))}
    </ScrollRow>
  );
}

export default defineComponentDoc({
  name: "ScrollRow",
  slug: "scroll-row",
  category: "casca",
  summary:
    "Fileira que rola na horizontal: chips, avatares, cards e capas, com setas nas pontas, gesto, esmaecimento e seleção opcional.",
  thumbnail: <FileiraDaMiniatura />,
  thumbnailScale: 0.7,
  usage: {
    component: FileiraDoUso,
    codeProps: { label: '"Categorias"', defaultValue: '"Todas"' },
    children:
      "{categorias.map((nome) => (\n    <ScrollRowItem key={nome} value={nome}>\n      {({ selected, select }) => (\n        <Chip selected={selected} onClick={select}>{nome}</Chip>\n      )}\n    </ScrollRowItem>\n  ))}",
    controls: [
      { prop: "arrows", kind: "segment", options: ["auto", "always", "never"] },
      { prop: "swipe", kind: "switch", initial: true },
      { prop: "step", kind: "segment", options: ["page", "item"] },
      { prop: "snap", kind: "switch", label: "snap", on: { value: "center" } },
      { prop: "centerActive", kind: "switch" },
      { prop: "gap", kind: "segment", options: ["xs", "sm", "md"], initial: "sm" },
    ],
  },
  api: ["ScrollRow", "ScrollRowItem"],
  members: [
    {
      name: "ScrollRowItem",
      text: "Dá valor e estado a um item. Como filho direto da fileira, recebe `value` e `disabled` (o motivo em texto segue para o conteúdo), e o conteúdo é uma função de `selected`, `select`, `disabled` e `reveal`. Marcar é explícito, pelo `select()`: o clique num botão secundário do card não marca.",
      example: exampleRef(
        "scroll-row-categorias",
        { "categorias.tsx": categorias, "produtos.ts": produtos },
        { layout: "app", width: "mobile", height: "content" },
      ),
    },
  ],
  anatomy: {
    parts: scrollRowParts,
    labels: { viewport: "Área que rola", list: "Lista", item: "Item", scrollButton: "Seta" },
    render: (classNames) => <FileiraDaMiniatura classNames={classNames} />,
  },
  guide: {
    props: [
      {
        title: "Capas com snap e sangria",
        text: 'Qualquer filho vira item: aqui, `Card`s de produto, que ficam da mesma altura. `itemWidth` dá a mesma largura a todos (token de espaço ou valor CSS, por breakpoint; padrão em `KitDefaults.ScrollRow`), e o card ocupa o item inteiro. `snap="start"` para o card alinhado ao soltar o gesto. Com `bleed={{ mobile: true }}`, abaixo de 768px (`md`) a fileira corre até a borda da tela (a calha `--page-gutter` da `Page` e do `Container`) e o primeiro card segue alinhado ao título. As setas aparecem só a partir de `md` e só com estouro; no celular, o gesto e o esmaecimento bastam.',
        example: exampleRef(
          "scroll-row-capas",
          { "capas.tsx": capas, "produtos.ts": produtos },
          { layout: "app", width: "mobile", height: "content" },
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action:
          "Sem seleção, passa por cada controle dos itens; com seleção, uma parada só, no item marcado.",
      },
      { keys: ["←", "→"], action: "Com seleção, vai de item em item (invertidas em RTL)." },
      { keys: ["Home", "End"], action: "Com seleção, vai ao primeiro e ao último item." },
    ],
    notes: [
      "A lista é um `ul` com o nome do `label`: o leitor de tela anuncia a contagem.",
      "O estado marcado é do controle de dentro: `selected` no `Chip` (`aria-pressed`) ou `aria-current` no link.",
      "As setas são botões com nome (`Itens anteriores`, `Próximos itens`) e `aria-controls`, fora da ordem do Tab: o teclado rola pelo foco.",
      "Itens sem nada focável (imagens, texto): a área que rola vira uma parada de Tab, e as setas do teclado a rolam.",
      "O link ativo (`aria-current`) entra à vista a cada render da fileira: a rota vem do `currentPath` do `KitProvider`.",
    ],
  },
  related: ["ChipGroup", "Tabs", "ButtonToggle"],
  whenToUse:
    "Use para uma fileira de itens que não cabe na largura e pode rolar: categorias, parceiros, produtos em destaque, links recentes.\n\n- Para filtros que marcam vários e quebram de linha, use o **ChipGroup**.\n- Para trocar o painel da tela, use as **Tabs**; para poucas opções de forma, o **ButtonToggle**.\n- Para uma faixa própria que rola, com esmaecimento e passo, use o `useScrollRegion` de `helpers`.",
});
