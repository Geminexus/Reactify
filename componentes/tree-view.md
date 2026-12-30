# TreeView

Árvore de itens aninhados: categorias, pastas, plano de contas, permissões. Abre e fecha, seleciona, busca os filhos sob demanda e filtra pela busca.

```tsx
import { TreeView } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly T[]` | — | Os nós da raiz. No formato padrão (`TreeViewItem`), cada um traz os `children`. |
| `label` | `string` | — | Nome acessível da árvore. |
| `getItemId` | `(item: T) => string` | — | O id do nó. Padrão: `item.id`. |
| `getItemLabel` | `(item: T) => ReactNode` | — | O nome do nó. Padrão: `item.label`. |
| `getItemText` | `(item: T) => string` | — | O texto do nome, quando ele é nó. Padrão: `item.textValue`. |
| `getItemChildren` | `(item: T) => readonly T[]` | — | Os filhos do nó. Padrão: `item.children`. |
| `hasItemChildren` | `(item: T) => boolean` | — | Se o nó tem filhos por buscar (`loadChildren`). Padrão: `item.hasChildren`. |
| `itemIcon` | `(item: T, state: TreeViewItemState) => ReactNode` | — | O ícone do nó, pelo estado (aberto, folha). Padrão: `item.icon` e `item.expandedIcon`. |
| `itemMeta` | `(item: T, state: TreeViewItemState) => ReactNode` | — | O fim da linha do nó. Padrão: `item.meta`. |
| `isItemDisabled` | `(item: T) => string \| boolean` | — | Se o nó está desabilitado; um texto diz o porquê. Padrão: `item.disabled`. |
| `itemHref` | `(item: T) => string` | — | O destino do nó: ele vira um link de verdade (o `linkRenderer` do `KitProvider`), e o nó da página aberta sai da rota (`currentPath`), com os ancestrais dele abertos no início. Padrão: `item.href`. |
| `renderItem` | `(item: T, state: TreeViewItemState) => ReactNode` | — | Desenha o conteúdo do nome no lugar do `label` (a seta, a caixa e o ícone seguem do kit). |
| `expanded` | `readonly string[]` | — | Os nós abertos (controlado), por id. |
| `defaultExpanded` | `readonly string[] \| "all"` | — | Os nós abertos no início (não controlado); `"all"` abre todos. Padrão: nenhum. |
| `expandOn` | `"row" \| "toggle"` | — | O que abre e fecha o nó com filhos: `row`, o clique na linha inteira, ou `toggle`, só a seta (a linha fica para escolher). Padrão: `row` sem seleção e sem link; `toggle` com seleção ou com `href` no nó. |
| `loadChildren` | `(item: T) => Promise<readonly T[]>` | — | Busca os filhos de um nó na primeira vez que ele abre (o nó precisa dizer que os tem: `hasChildren`). Enquanto a promessa não termina, a seta vira o indicador; se rejeitar, a linha diz que falhou e abrir de novo tenta outra vez. Sem estado no app. @example <TreeView items={folders} loadChildren={(folder) => api.listFolder(folder.id)} /> |
| `query` | `string` | — | O termo da busca: ficam os nós que casam (sem caixa nem acento) e os ancestrais deles, já abertos, com o trecho em destaque. Vazio mostra a árvore inteira. O campo de busca é do app (o `SearchField`). |
| `guides` | `boolean` | `false` | Linhas verticais que ligam os filhos ao pai. Padrão: `false`. |
| `density` | `KitDensity` | — | A altura das linhas: `compact`, `default` ou `comfortable`. Sem ela, segue a do ancestral. |
| `loading` | `boolean` | — | Carregando os itens da raiz: desenha linhas de esqueleto. |
| `empty` | `ReactNode` | — | O que mostrar sem nenhum item (fora da busca). Padrão: nada. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<TreeViewPart>` | — | Classes por parte (`treeViewParts`); somam às do kit. |
| `slots` | `Slots<{ toggle: { expanded: boolean; loading: boolean; }; empty: { query: string; }; }>` | — | Conteúdo das partes: `toggle` (a seta) recebe `{ expanded, loading }` e o padrão; `empty`, o que aparece quando a busca não acha nada. |
| `selection` | `"checkbox" \| "none" \| "multiple" \| "single"` | — | O que a árvore seleciona. `none` (padrão): nada, o clique abre o nó e chama o `onItemClick`. `single`: um nó por vez. `multiple`: vários, o clique alterna. `checkbox`: caixa em cada nó; marcar o pai marca os filhos, e o pai com só parte marcada fica em traço. |
| `value` | `string \| readonly string[] \| null` | — | O nó escolhido (controlado). `null`: nenhum. Os nós escolhidos (controlado), por id. No `checkbox`, traz as folhas marcadas e os pais com todas as folhas marcadas. |
| `defaultValue` | `string \| readonly string[] \| null` | `null` | O nó escolhido no início (não controlado). Padrão: `null`. Os nós escolhidos no início (não controlado). Padrão: nenhum. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao ativar um nó (clique, Enter). Não roda no desabilitado. |
| `onExpandedChange` | `(expanded: string[]) => void` | Chamado com os ids abertos a cada mudança. |
| `onValueChange` | `((value: string \| null) => void) \| ((value: string[]) => void)` | Chamado com o id do nó escolhido. Chamado com os ids escolhidos, na ordem da árvore. |

### Slots

- `slots.toggle`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ expanded: boolean; loading: boolean; }>`
- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ query: string; }>`

### Partes

- `className`
  - `data-selection` (`"none" | "single" | "multiple" | "checkbox"`): O modo de seleção em vigor (`selection`).
  - `data-guides`: Com as linhas-guia dos níveis (`guides`).
  - `data-density` (`"compact" | "default" | "comfortable"`): A densidade pedida (`density`); sem ela, segue a do ancestral.
  - `data-loading`: Carregando os itens (`loading`).
- `classNames.item`
- `classNames.row`
  - `data-level`: A profundidade do nó, de 1 (raiz).
  - `data-expanded`: O nó está aberto.
  - `data-leaf`: O nó não tem filhos.
  - `data-selected`: O nó está escolhido (`single`, `multiple`).
  - `data-checked` (`"true" | "mixed"`): A caixa do nó: marcada, ou `mixed` com só parte dos filhos marcada.
  - `data-active`: O nó é a página aberta (`itemHref` e a rota).
  - `data-disabled`: O nó está desabilitado.
  - `data-loading`: Buscando os filhos do nó (`loadChildren`).
  - `data-load-error`: A busca dos filhos do nó falhou.
- `classNames.toggle`
- `classNames.checkbox`
- `classNames.icon`
- `classNames.label`
- `classNames.reason`
- `classNames.meta`
- `classNames.group`
- `classNames.empty`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TreeViewItemState](https://geminexus.github.io/Reactify/api/tipos/TreeViewItemState.md), [TreeViewPart](https://geminexus.github.io/Reactify/api/tipos/TreeViewPart.md).

## Anatomia

- `className`: Raiz
- `classNames.item`: Nó (a linha e os filhos)
- `classNames.row`: Linha
- `classNames.toggle`: Casa da seta
- `classNames.checkbox`: Caixa
- `classNames.icon`: Ícone
- `classNames.label`: Nome
- `classNames.reason`: Motivo do desabilitado
- `classNames.meta`: Fim da linha
- `classNames.group`: Lista dos filhos
- `classNames.empty`: Vazio

## Guia

### Props

#### Os itens e o fim da linha

`items` é a lista dos nós da raiz; cada nó traz `id`, `label` e os `children`. `meta` ocupa o fim da linha (uma contagem, um selo, um tamanho), `icon` vem antes do nome, e `disabled` em texto desabilita e diz o porquê abaixo dele. `defaultExpanded` abre os nós pelo id (`"all"` abre todos); `expanded` com `onExpandedChange` controla. Os filhos de um nó fechado não são desenhados.

```tsx title="categorias.tsx"
import { TreeView } from "@geminexus/reactify";

import { categories } from "./categorias";

function ProductCategories() {
  return (
    <div className="w-full max-w-sm">
      {/* O `meta` de cada item é a contagem no fim da linha; o `disabled` em
          texto diz o porquê abaixo do nome. */}
      <TreeView label="Categorias de produto" items={categories} defaultExpanded={["bebidas"]} />
    </div>
  );
}
```

```ts title="categorias.ts"
import type { TreeViewItem } from "@geminexus/reactify";

/** As categorias da loja, com a contagem de produtos no fim da linha. */
export const categories: TreeViewItem[] = [
  {
    id: "bebidas",
    label: "Bebidas",
    meta: "48",
    children: [
      {
        id: "cafes",
        label: "Cafés",
        meta: "21",
        children: [
          { id: "cafes-graos", label: "Em grãos", meta: "9" },
          { id: "cafes-moido", label: "Torrado e moído", meta: "8" },
          { id: "cafes-capsulas", label: "Cápsulas", meta: "4" },
        ],
      },
      { id: "chas", label: "Chás e infusões", meta: "15" },
      { id: "sucos", label: "Sucos e néctares", meta: "12" },
    ],
  },
  {
    id: "mercearia",
    label: "Mercearia",
    meta: "63",
    children: [
      { id: "graos", label: "Arroz, feijão e grãos", meta: "27" },
      { id: "massas", label: "Massas e molhos", meta: "22" },
      { id: "acucares", label: "Açúcares e adoçantes", meta: "14" },
    ],
  },
  {
    id: "limpeza",
    label: "Limpeza",
    meta: "31",
    children: [
      { id: "roupas", label: "Cuidado com as roupas", meta: "13" },
      { id: "casa", label: "Casa e superfícies", meta: "18" },
    ],
  },
  { id: "sazonais", label: "Sazonais", meta: "0", disabled: "Categoria sem produtos." },
];
```

#### Seleção com caixa e pai em traço

`selection` é `"checkbox"`, `"none"`, `"multiple"`, `"single"`. No `checkbox`, marcar o pai marca todos os filhos, e o pai com só parte marcada fica em traço (`aria-checked="mixed"`); o desabilitado fica de fora. O valor traz as folhas marcadas e os pais completos, na ordem da árvore. No `single` e no `multiple`, a linha inteira escolhe, e a seta abre.

```tsx title="permissoes.tsx"
import { TreeView, useFormat, type TreeViewItem } from "@geminexus/reactify";
import { useState } from "react";

const permissions: TreeViewItem[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    children: [
      { id: "pedidos.ver", label: "Ver pedidos" },
      { id: "pedidos.criar", label: "Criar e editar" },
      { id: "pedidos.cancelar", label: "Cancelar" },
    ],
  },
  {
    id: "faturas",
    label: "Faturas",
    children: [
      { id: "faturas.ver", label: "Ver faturas" },
      { id: "faturas.emitir", label: "Emitir nota fiscal" },
      {
        id: "faturas.estornar",
        label: "Estornar pagamento",
        disabled: "Só o dono da conta estorna pagamentos.",
      },
    ],
  },
  {
    id: "estoque",
    label: "Estoque",
    children: [
      { id: "estoque.ver", label: "Ver o estoque" },
      { id: "estoque.ajustar", label: "Ajustar quantidades" },
    ],
  },
];

function RolePermissions() {
  const { formatPlural } = useFormat();
  const [granted, setGranted] = useState<string[]>(["pedidos.ver", "pedidos.criar", "faturas.ver"]);
  // O valor traz as folhas marcadas e os pais completos: as permissões são as folhas.
  const count = granted.filter((id) => id.includes(".")).length;
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TreeView
        label="Permissões do papel Atendimento"
        selection="checkbox"
        items={permissions}
        defaultExpanded="all"
        value={granted}
        onValueChange={setGranted}
      />
      <p className="text-meta text-muted-foreground">
        {formatPlural(count, {
          0: "Nenhuma permissão concedida",
          one: "# permissão concedida",
          other: "# permissões concedidas",
        })}
      </p>
    </div>
  );
}
```

#### Filhos sob demanda

Com `loadChildren`, o nó que diz ter filhos (`hasChildren`) os busca na primeira vez que abre: a seta vira o indicador enquanto a promessa não termina, e os filhos ficam guardados. Se a busca falha, a linha diz o que houve e volta a fechada: abrir de novo tenta outra vez. Abra a Região Norte, que falha na primeira tentativa.

```tsx title="sob-demanda.tsx"
import { TreeView, type TreeViewItem } from "@geminexus/reactify";
import { FolderIcon, FolderOpenIcon, MapPinIcon } from "lucide-react";

const folder = { icon: <FolderIcon aria-hidden />, expandedIcon: <FolderOpenIcon aria-hidden /> };

const regions: TreeViewItem[] = [
  { id: "sul", label: "Região Sul", hasChildren: true, ...folder },
  { id: "sudeste", label: "Região Sudeste", hasChildren: true, ...folder },
  { id: "norte", label: "Região Norte", hasChildren: true, ...folder },
];

const routes: Record<string, TreeViewItem[]> = {
  sul: [
    { id: "sul-curitiba", label: "Curitiba e região", meta: "14 entregas" },
    { id: "sul-litoral", label: "Litoral do Paraná", meta: "6 entregas" },
  ],
  sudeste: [
    { id: "se-capital", label: "São Paulo, capital", meta: "32 entregas" },
    { id: "se-campinas", label: "Campinas e região", meta: "11 entregas" },
  ],
};

// No app, a chamada à API. Aqui, a resposta chega em 0,9 s, e a Região Norte
// falha na primeira tentativa, para mostrar o erro e o tentar de novo.
let northAttempts = 0;
async function loadRoutes(region: TreeViewItem): Promise<TreeViewItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (region.id === "norte") {
    northAttempts += 1;
    if (northAttempts === 1) throw new Error("Failed to fetch");
    return [{ id: "norte-manaus", label: "Manaus", meta: "3 entregas" }];
  }
  return (routes[region.id] ?? []).map((route) => ({
    ...route,
    icon: <MapPinIcon aria-hidden />,
  }));
}

function DeliveryRoutes() {
  return (
    <div className="w-full max-w-sm">
      {/* O nó diz que tem filhos (`hasChildren`) e a árvore os busca na
          primeira vez que ele abre. Sem estado no app. */}
      <TreeView label="Rotas de entrega" items={regions} loadChildren={loadRoutes} />
    </div>
  );
}
```

#### Busca

`query` filtra a árvore sem diferenciar caixa nem acento: ficam os nós que casam, com os filhos deles, e os ancestrais de cada achado, já abertos, com o trecho em destaque. O campo é do app: aqui, o `SearchField`. Sem achado, a árvore mostra “Nada encontrado.” (o slot `empty` troca).

```tsx title="busca.tsx"
import { SearchField, TreeView } from "@geminexus/reactify";
import { useState } from "react";

import { categories } from "./categorias";

function CategorySearch() {
  const [query, setQuery] = useState("ca");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchField
        label="Buscar categoria"
        labelPlacement="hidden"
        placeholder="Buscar categoria"
        value={query}
        onChange={(value) => setQuery(value ?? "")}
      />
      {/* Ficam os nós que casam e os ancestrais deles, já abertos, com o
          trecho em destaque. O campo é do app. */}
      <TreeView label="Categorias de produto" items={categories} query={query} />
    </div>
  );
}
```

```ts title="categorias.ts"
import type { TreeViewItem } from "@geminexus/reactify";

/** As categorias da loja, com a contagem de produtos no fim da linha. */
export const categories: TreeViewItem[] = [
  {
    id: "bebidas",
    label: "Bebidas",
    meta: "48",
    children: [
      {
        id: "cafes",
        label: "Cafés",
        meta: "21",
        children: [
          { id: "cafes-graos", label: "Em grãos", meta: "9" },
          { id: "cafes-moido", label: "Torrado e moído", meta: "8" },
          { id: "cafes-capsulas", label: "Cápsulas", meta: "4" },
        ],
      },
      { id: "chas", label: "Chás e infusões", meta: "15" },
      { id: "sucos", label: "Sucos e néctares", meta: "12" },
    ],
  },
  {
    id: "mercearia",
    label: "Mercearia",
    meta: "63",
    children: [
      { id: "graos", label: "Arroz, feijão e grãos", meta: "27" },
      { id: "massas", label: "Massas e molhos", meta: "22" },
      { id: "acucares", label: "Açúcares e adoçantes", meta: "14" },
    ],
  },
  {
    id: "limpeza",
    label: "Limpeza",
    meta: "31",
    children: [
      { id: "roupas", label: "Cuidado com as roupas", meta: "13" },
      { id: "casa", label: "Casa e superfícies", meta: "18" },
    ],
  },
  { id: "sazonais", label: "Sazonais", meta: "0", disabled: "Categoria sem produtos." },
];
```

### Exemplos

#### Pastas e arquivos, com o dado do app

O dado não precisa ter o formato da peça: `getItemLabel` e `getItemChildren` dizem onde ler, `itemIcon` escolhe o ícone pelo estado (a pasta aberta) e `itemMeta` formata o tamanho. `guides` desenha as linhas que ligam os filhos ao pai, e `selection="single"` guarda o arquivo aberto. Nome longo quebra em linhas, sem corte.

```tsx title="pastas.tsx"
import { TreeView, useFormat } from "@geminexus/reactify";
import {
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
} from "lucide-react";
import { useState } from "react";

interface FileNode {
  id: string;
  name: string;
  kind: "folder" | "sheet" | "document" | "image";
  bytes?: number;
  files?: FileNode[];
}

const files: FileNode[] = [
  {
    id: "fiscal",
    name: "Fiscal",
    kind: "folder",
    files: [
      {
        id: "notas-marco",
        name: "Notas de março",
        kind: "folder",
        files: [
          {
            id: "nf-1042",
            name: "NF-e 1042 Mercado Bom Preço.pdf",
            kind: "document",
            bytes: 184_320,
          },
          {
            id: "nf-1043",
            name: "NF-e 1043 Padaria Trigo Fino.pdf",
            kind: "document",
            bytes: 176_128,
          },
        ],
      },
      { id: "apuracao", name: "Apuração do trimestre.xlsx", kind: "sheet", bytes: 96_256 },
    ],
  },
  {
    id: "catalogo",
    name: "Catálogo",
    kind: "folder",
    files: [
      { id: "foto-cafe", name: "cafe-torrado-1kg.jpg", kind: "image", bytes: 742_400 },
      { id: "precos", name: "Tabela de preços.xlsx", kind: "sheet", bytes: 48_128 },
    ],
  },
  { id: "contrato", name: "Contrato de fornecimento 2026.pdf", kind: "document", bytes: 512_000 },
];

const fileIcons = {
  sheet: <FileSpreadsheetIcon aria-hidden />,
  document: <FileTextIcon aria-hidden />,
  image: <ImageIcon aria-hidden />,
};

function FileBrowser() {
  const { formatBytes } = useFormat();
  const [selected, setSelected] = useState<string | null>("apuracao");
  return (
    <div className="w-full max-w-md">
      {/* O dado é do app (`FileNode`): os `getItem…` dizem onde ler cada coisa,
          sem converter a lista. No formato padrão (`TreeViewItem`), o mesmo nó
          seria `{ id, label, icon, expandedIcon, meta, children }`. */}
      <TreeView<FileNode>
        label="Arquivos"
        items={files}
        getItemLabel={(file) => file.name}
        getItemChildren={(file) => file.files}
        // A pasta troca de ícone ao abrir; o arquivo, pelo tipo.
        itemIcon={(file, { expanded }) =>
          file.kind === "folder" ? (
            expanded ? (
              <FolderOpenIcon aria-hidden />
            ) : (
              <FolderIcon aria-hidden />
            )
          ) : (
            fileIcons[file.kind]
          )
        }
        itemMeta={(file) => (file.bytes === undefined ? undefined : formatBytes(file.bytes))}
        guides
        selection="single"
        value={selected}
        onValueChange={setSelected}
        defaultExpanded={["fiscal"]}
      />
    </div>
  );
}
```

#### Navegação por link

Com `href` no nó, ele é um link de verdade, desenhado pelo `linkRenderer` do `KitProvider`: dá para abrir em nova aba. O nó da página aberta sai da rota (`aria-current="page"`), e os pais dele abrem sozinhos no início. Com link, só a seta abre e fecha o grupo.

```tsx title="navegacao.tsx"
import { TreeView, type TreeViewItem } from "@geminexus/reactify";

// Com `href`, o nó é um link de verdade (o `linkRenderer` do `KitProvider`):
// abre em nova aba, e o da página aberta sai da rota, com os pais abertos.
const sections: TreeViewItem[] = [
  {
    id: "comecar",
    label: "Começar",
    children: [
      { id: "instalacao", label: "Instalação", href: "#instalacao" },
      { id: "primeira-tela", label: "Primeira tela", href: "#primeira-tela" },
    ],
  },
  {
    id: "pedidos",
    label: "Pedidos",
    children: [
      { id: "criar", label: "Criar um pedido", href: "#criar-pedido" },
      { id: "faturar", label: "Faturar e emitir nota", href: "#faturar" },
      {
        id: "integracoes",
        label: "Integrações",
        children: [
          { id: "marketplace", label: "Marketplaces", href: "#marketplaces" },
          { id: "transportadora", label: "Transportadoras", href: "#transportadoras" },
        ],
      },
    ],
  },
  { id: "suporte", label: "Falar com o suporte", href: "#suporte" },
];

function HelpCenterNav() {
  return (
    <nav aria-label="Central de ajuda" className="w-full max-w-xs">
      <TreeView label="Central de ajuda" items={sections} defaultExpanded={["pedidos"]} />
    </nav>
  );
}
```

#### Num painel, com o detalhe ao lado

O plano de contas no painel lateral de um `SplitLayout`, com `density="compact"` e um nó escolhido por vez. Abaixo de `md`, o painel empilha acima do detalhe.

```tsx title="no-painel.tsx"
import {
  Card,
  DescriptionList,
  SplitLayout,
  TreeView,
  type TreeViewItem,
} from "@geminexus/reactify";
import { useState } from "react";

const accounts: TreeViewItem[] = [
  {
    id: "receitas",
    label: "1. Receitas",
    children: [
      { id: "vendas", label: "1.1 Vendas de produtos", meta: "R$ 184,2 mil" },
      { id: "fretes", label: "1.2 Fretes cobrados", meta: "R$ 9,4 mil" },
    ],
  },
  {
    id: "despesas",
    label: "2. Despesas",
    children: [
      {
        id: "pessoal",
        label: "2.1 Pessoal",
        children: [
          { id: "salarios", label: "2.1.1 Salários", meta: "R$ 41,0 mil" },
          { id: "beneficios", label: "2.1.2 Benefícios", meta: "R$ 7,8 mil" },
        ],
      },
      { id: "aluguel", label: "2.2 Aluguel e condomínio", meta: "R$ 12,5 mil" },
    ],
  },
];

// O nome da conta pelo id, para o painel do detalhe.
const names = new Map(
  accounts
    .flatMap((group) => [group, ...(group.children ?? [])])
    .flatMap((node) => [node, ...(node.children ?? [])])
    .map((node) => [node.id, String(node.label)]),
);

const notes: Record<string, string> = {
  vendas: "Tudo o que sai faturado pelo balcão e pela loja virtual.",
  fretes: "O frete repassado ao cliente no pedido.",
  salarios: "Folha do mês, com encargos.",
  beneficios: "Vale-transporte, refeição e plano de saúde.",
  aluguel: "Loja da Rua das Laranjeiras e depósito.",
};

function ChartOfAccounts() {
  const [account, setAccount] = useState<string | null>("salarios");
  return (
    <Card title="Plano de contas" className="w-full">
      <SplitLayout
        asideSide="start"
        asideLabel="Contas"
        aside={
          <TreeView
            label="Plano de contas"
            items={accounts}
            defaultExpanded="all"
            density="compact"
            selection="single"
            value={account}
            onValueChange={setAccount}
          />
        }
      >
        <DescriptionList
          layout="stacked"
          items={[
            { label: "Conta", value: (account && names.get(account)) ?? "Nenhuma" },
            {
              label: "O que entra",
              value: (account && notes[account]) ?? "Escolha uma conta de lançamento.",
            },
          ]}
        />
      </SplitLayout>
    </Card>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Entra na árvore e sai dela: só um nó é parada de Tab. |
| `↑` `↓` | Anda entre os nós à vista. |
| `→` | Abre o nó fechado; no aberto, vai ao primeiro filho. |
| `←` | Fecha o nó aberto; no fechado ou na folha, sobe ao pai. |
| `Home` `End` | Vai ao primeiro e ao último nó à vista. |
| `Enter` | Ativa o nó: abre ou fecha, escolhe, ou segue o link. |
| `Espaço` | Escolhe o nó ou marca a caixa. |
| `*` | Abre todos os irmãos do nó. |
| `A` `…` `Z` | Vai ao próximo nó cujo nome começa com o que foi digitado. |

- É uma árvore (`role="tree"`): cada linha é um `treeitem` com o nível, a posição entre os irmãos e o estado de aberto. Dê nome a ela com `label`.
- No `checkbox`, o estado vai no `aria-checked` da linha (`mixed` no pai com só parte marcada); a caixa é só o desenho. No `single` e no `multiple`, vai no `aria-selected`.
- O nome da linha é tudo o que se lê nela: o nome, o fim da linha e, quando há, o motivo do desabilitado ou a falha ao carregar (que também é anunciada). Os filhos ficam fora do nome do pai.
- A seta tem a altura da linha inteira, e a linha segue a altura de toque da densidade (44px no celular).

## Quando usar e quando não usar

Use quando os itens têm pai e filho e a pessoa precisa ver ou percorrer os níveis: categorias, pastas, plano de contas, permissões por módulo.

- Para itens sem níveis, use a **List**.
- Para o menu do app, use a navegação do **AppShell**, que já trata os grupos.
- Para poucas seções de texto que abrem e fecham, use o **Accordion**.
- Para linhas com colunas e um detalhe que expande, use a **DataTable**.

## Veja também

- [List](https://geminexus.github.io/Reactify/componentes/list.md)
- [Accordion](https://geminexus.github.io/Reactify/componentes/accordion.md)
- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
- [SearchField](https://geminexus.github.io/Reactify/componentes/search-field.md)
