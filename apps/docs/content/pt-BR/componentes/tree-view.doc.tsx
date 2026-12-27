import { TreeView, treeViewParts, type TreeViewProps } from "@geminexus/reactify";
import { FolderIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import busca from "../../../examples/tree-view/busca.example.tsx?raw";
import { categories } from "../../../examples/tree-view/categorias";
import categoriasDados from "../../../examples/tree-view/categorias.ts?raw";
import categorias from "../../../examples/tree-view/categorias.example.tsx?raw";
import navegacao from "../../../examples/tree-view/navegacao.example.tsx?raw";
import noPainel from "../../../examples/tree-view/no-painel.example.tsx?raw";
import pastas from "../../../examples/tree-view/pastas.example.tsx?raw";
import permissoes from "../../../examples/tree-view/permissoes.example.tsx?raw";
import sobDemanda from "../../../examples/tree-view/sob-demanda.example.tsx?raw";

// O Uso desenha as categorias da loja numa largura de painel lateral.
function CategoriasDoUso(props: Pick<TreeViewProps, "guides" | "density" | "expandOn">) {
  return (
    <div className="w-full max-w-sm">
      <TreeView
        {...props}
        label="Categorias de produto"
        items={categories}
        defaultExpanded={["bebidas", "cafes"]}
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "TreeView",
  slug: "tree-view",
  category: "dados",
  summary:
    "Árvore de itens aninhados: categorias, pastas, plano de contas, permissões. Abre e fecha, seleciona, busca os filhos sob demanda e filtra pela busca.",
  thumbnail: (
    <div className="w-64">
      <TreeView label="Categorias" items={categories.slice(0, 2)} defaultExpanded={["bebidas"]} />
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: CategoriasDoUso,
    codeProps: { label: '"Categorias de produto"', items: "categories" },
    controls: [
      { prop: "guides", kind: "switch" },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      {
        prop: "expandOn",
        kind: "segment",
        options: ["row", "toggle"],
        initial: "row",
        initialIsDefault: true,
      },
    ],
  },
  api: ["TreeView"],
  anatomy: {
    parts: treeViewParts,
    labels: {
      root: "Raiz (a árvore)",
      item: "Nó (a linha e os filhos)",
      row: "Linha",
      toggle: "Casa da seta",
      checkbox: "Caixa",
      icon: "Ícone",
      label: "Nome",
      reason: "Motivo do desabilitado",
      meta: "Fim da linha",
      group: "Lista dos filhos",
      empty: "Vazio",
    },
    render: (classNames) => (
      <div className="w-80 max-w-full">
        <TreeView
          classNames={classNames}
          label="Categorias"
          selection="checkbox"
          defaultExpanded="all"
          defaultValue={["cafes"]}
          items={[
            {
              id: "bebidas",
              label: "Bebidas",
              icon: <FolderIcon aria-hidden />,
              meta: "36",
              children: [
                { id: "cafes", label: "Cafés", meta: "21" },
                { id: "chas", label: "Chás", meta: "15", disabled: "Sem produtos ativos." },
              ],
            },
          ]}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Os itens e o fim da linha",
        text: '`items` é a lista dos nós da raiz; cada nó traz `id`, `label` e os `children`. `meta` ocupa o fim da linha (uma contagem, um selo, um tamanho), `icon` vem antes do nome, e `disabled` em texto desabilita e diz o porquê abaixo dele. `defaultExpanded` abre os nós pelo id (`"all"` abre todos); `expanded` com `onExpandedChange` controla. Os filhos de um nó fechado não são desenhados.',
        example: exampleRef("tree-view-categorias", {
          "categorias.tsx": categorias,
          "categorias.ts": categoriasDados,
        }),
      },
      {
        title: "Seleção com caixa e pai em traço",
        text: '`selection` é <ApiValues of="TreeView.selection" />. No `checkbox`, marcar o pai marca todos os filhos, e o pai com só parte marcada fica em traço (`aria-checked="mixed"`); o desabilitado fica de fora. O valor traz as folhas marcadas e os pais completos, na ordem da árvore. No `single` e no `multiple`, a linha inteira escolhe, e a seta abre.',
        example: exampleRef("tree-view-permissoes", { "permissoes.tsx": permissoes }),
      },
      {
        title: "Filhos sob demanda",
        text: "Com `loadChildren`, o nó que diz ter filhos (`hasChildren`) os busca na primeira vez que abre: a seta vira o indicador enquanto a promessa não termina, e os filhos ficam guardados. Se a busca falha, a linha diz o que houve e volta a fechada: abrir de novo tenta outra vez. Abra a Região Norte, que falha na primeira tentativa.",
        example: exampleRef("tree-view-sob-demanda", { "sob-demanda.tsx": sobDemanda }),
      },
      {
        title: "Busca",
        text: "`query` filtra a árvore sem diferenciar caixa nem acento: ficam os nós que casam, com os filhos deles, e os ancestrais de cada achado, já abertos, com o trecho em destaque. O campo é do app: aqui, o `SearchField`. Sem achado, a árvore mostra “Nada encontrado.” (o slot `empty` troca).",
        example: exampleRef("tree-view-busca", {
          "busca.tsx": busca,
          "categorias.ts": categoriasDados,
        }),
      },
    ],
    examples: [
      {
        title: "Pastas e arquivos, com o dado do app",
        text: 'O dado não precisa ter o formato da peça: `getItemLabel` e `getItemChildren` dizem onde ler, `itemIcon` escolhe o ícone pelo estado (a pasta aberta) e `itemMeta` formata o tamanho. `guides` desenha as linhas que ligam os filhos ao pai, e `selection="single"` guarda o arquivo aberto. Nome longo quebra em linhas, sem corte.',
        example: exampleRef("tree-view-pastas", { "pastas.tsx": pastas }),
      },
      {
        title: "Navegação por link",
        text: 'Com `href` no nó, ele é um link de verdade, desenhado pelo `linkRenderer` do `KitProvider`: dá para abrir em nova aba. O nó da página aberta sai da rota (`aria-current="page"`), e os pais dele abrem sozinhos no início. Com link, só a seta abre e fecha o grupo.',
        example: exampleRef("tree-view-navegacao", { "navegacao.tsx": navegacao }),
      },
      {
        title: "Num painel, com o detalhe ao lado",
        text: 'O plano de contas no painel lateral de um `SplitLayout`, com `density="compact"` e um nó escolhido por vez. Abaixo de `md`, o painel empilha acima do detalhe.',
        example: exampleRef("tree-view-no-painel", { "no-painel.tsx": noPainel }, "wide"),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Entra na árvore e sai dela: só um nó é parada de Tab." },
      { keys: ["↑", "↓"], action: "Anda entre os nós à vista." },
      { keys: ["→"], action: "Abre o nó fechado; no aberto, vai ao primeiro filho." },
      { keys: ["←"], action: "Fecha o nó aberto; no fechado ou na folha, sobe ao pai." },
      { keys: ["Home", "End"], action: "Vai ao primeiro e ao último nó à vista." },
      { keys: ["Enter"], action: "Ativa o nó: abre ou fecha, escolhe, ou segue o link." },
      { keys: ["Espaço"], action: "Escolhe o nó ou marca a caixa." },
      { keys: ["*"], action: "Abre todos os irmãos do nó." },
      {
        keys: ["A", "…", "Z"],
        action: "Vai ao próximo nó cujo nome começa com o que foi digitado.",
      },
    ],
    notes: [
      'É uma árvore (`role="tree"`): cada linha é um `treeitem` com o nível, a posição entre os irmãos e o estado de aberto. Dê nome a ela com `label`.',
      "No `checkbox`, o estado vai no `aria-checked` da linha (`mixed` no pai com só parte marcada); a caixa é só o desenho. No `single` e no `multiple`, vai no `aria-selected`.",
      "O nome da linha é tudo o que se lê nela: o nome, o fim da linha e, quando há, o motivo do desabilitado ou a falha ao carregar (que também é anunciada). Os filhos ficam fora do nome do pai.",
      "A seta tem a altura da linha inteira, e a linha segue a altura de toque da densidade (44px no celular).",
    ],
  },
  agent: {
    usage: `<TreeView
  label="Categorias"
  items={[
    { id: "bebidas", label: "Bebidas", children: [{ id: "cafes", label: "Cafés" }] },
    { id: "limpeza", label: "Limpeza" },
  ]}
/>`,
  },
  related: ["List", "Accordion", "DataTable", "SearchField"],
  whenToUse:
    "Use quando os itens têm pai e filho e a pessoa precisa ver ou percorrer os níveis: categorias, pastas, plano de contas, permissões por módulo.\n\n- Para itens sem níveis, use a **List**.\n- Para o menu do app, use a navegação do **AppShell**, que já trata os grupos.\n- Para poucas seções de texto que abrem e fecham, use o **Accordion**.\n- Para linhas com colunas e um detalhe que expande, use a **DataTable**.",
});
