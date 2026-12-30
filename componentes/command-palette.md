# CommandPalette

Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor.

```tsx
import { CommandPalette } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `groups` (obrigatória) | `ReadonlyArray<CommandGroupConfig>` | — | Grupos de comandos. O `id` de cada comando é único na paleta inteira. |
| `recent` | `ReadonlyArray<string>` | `[]` | Ids dos comandos usados por último, do mais recente ao mais antigo. Vão para o grupo "Recentes", no topo, e saem do grupo de origem para não aparecerem duas vezes. Id que não existe (ou de comando oculto) é ignorado. |
| `open` | `boolean` | — | Paleta aberta (controlado). Sem ela, a paleta guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberta (não controlado). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre a paleta (um `Button`): o `onClick` dele roda antes e, com `preventDefault`, a paleta não abre; o foco volta a ele ao fechar. |
| `search` | `string` | — | Texto da busca (controlado). |
| `defaultSearch` | `string` | `""` | Texto inicial da busca (não controlado). Padrão `""`. |
| `loading` | `boolean` | `false` | Busca em andamento (no servidor): a lista dá lugar a um esqueleto que anuncia "Carregando", e o "nenhuma ação encontrada" espera. |
| `filter` | `boolean \| ((item: CommandItemConfig, search: string) => boolean)` | `true` | Como a busca filtra. `true` (padrão): no rótulo, nas `keywords` e na `description` em texto, sem caixa nem acento, a busca inteira casa como trecho de um deles ou, com várias palavras, cada palavra casa pelo começo de uma palavra de qualquer um deles ("excl ped" acha "Excluir pedido"). `false`: os grupos aparecem como vieram (o servidor já filtrou). Uma função decide por comando. Com a busca vazia, tudo aparece. |
| `closeOnSelect` | `boolean` | `true` | Fecha a paleta depois de executar um comando. Padrão `true`; `false` deixa a pessoa executar vários em seguida. |
| `placeholder` | `string` | — | Texto do campo de busca vazio. Padrão: o `commandPalettePlaceholder` das mensagens. |
| `shortcut` | `boolean` | `true` | Liga o atalho Ctrl+K / ⌘K. |
| `className` | `string` | — | Classes extras no popup da paleta (o quadro do diálogo). |
| `classNames` | `ClassNames<CommandPalettePart>` | — | Classes por parte (`commandPaletteParts`): `input` (o campo de busca), `close` (o botão Fechar), `list` (a rolagem dos comandos), `group` (cada grupo, com o título), `groupHeading` (o texto do título do grupo), `item` (cada comando), `empty` (o "nenhuma ação encontrada") e `shortcut` (cada tecla do atalho). O popup muda de posição e de altura do item a partir de `md` (768px) e de largura a partir de `sm` (640px): para vencer, use a mesma variante (`md:top-8`). |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada comando (a opção da lista): eventos, `data-*`, `aria-*`, `className`. O kit vence no estado (`role`, `aria-*`, `data-*` dos `States`); `className` soma; o clique do kit roda antes do seu. Com `href`, vão para a opção, não para o link escondido. @example itemProps={(command) => ({ "data-testid": `comando-${command.id}` })} |
| `slotProps` | `SlotProps<CommandPaletteSlotProps>` | — | Props das subpeças do kit (`CommandPaletteSlotProps`): `listItem`. Aceita padrão pelo `KitDefaults` (chave `CommandPalette`); a instância vence. @example <CommandPalette groups={groups} slotProps={{ listItem: { density: "default" } }} /> |
| `slots` | `Slots<CommandPaletteSlotMap>` | — | Conteúdo de partes: `empty` (o texto do "nenhuma ação encontrada"), `footer` (rodapé sob a lista, como uma linha de atalhos) e `item` (o conteúdo de cada comando: um selo ao lado, outro desenho inteiro). O `empty` e o `item` aceitam função com `renderDefault`. No `item`, o kit mantém a opção em volta: o papel, a seleção pelas setas, o `aria-keyshortcuts`, a escolha e o link do `href`; o nome acessível sai do conteúdo do slot (ou do `textValue`, com rótulo em nó). @example slots={{ footer: <p className="p-2 text-meta">Enter executa</p> }} slots={{ item: ({ item }, renderDefault) => item.id === "export" ? <>{renderDefault()}<Badge>novo</Badge></> : renderDefault() }} |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (atalho, ativador, Esc, escolha de um comando). |
| `onSearchChange` | `(search: string) => void` | A cada tecla na busca. Com `filter={false}`, é aqui que o app busca no servidor e devolve os `groups` já filtrados. Com a busca não controlada, fechar a paleta limpa o texto e chama `onSearchChange("")`. |

### Slots

- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<undefined>`
- `slots.footer`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<undefined>`
- `slots.item`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<CommandPaletteItemSlot>`

### Partes

- `classNames.input`
- `classNames.close`
- `classNames.list`
- `classNames.group`
- `classNames.groupHeading`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: o comando apaga ou interrompe (`destructive`); `default`: os demais.
  - `data-selected`: Comando ativo (a seta ou o ponteiro o marcou).
  - `data-disabled`: Comando desabilitado ou em andamento.
- `classNames.empty`
- `classNames.shortcut`

Tipos do kit citados: [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [CommandGroupConfig](https://geminexus.github.io/Reactify/api/tipos/CommandGroupConfig.md), [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md), [CommandPaletteItemSlot](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteItemSlot.md), [CommandPalettePart](https://geminexus.github.io/Reactify/api/tipos/CommandPalettePart.md), [CommandPaletteSlotMap](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteSlotMap.md), [CommandPaletteSlotProps](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

## Guia

### Props

#### Abrir por botão

O `trigger` abre a paleta, e o foco volta a ele ao fechar. A paleta guarda o próprio estado (aberta e busca): o app não precisa de `useState`. O atalho Ctrl+K (⌘K) vem ligado; aqui ele fica com a busca do site (`shortcut={false}`).

```tsx title="por-botao.tsx"
import { Button, CommandPalette } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";

import { commands } from "./comandos";

function ByButton() {
  return (
    <CommandPalette
      groups={commands}
      // O atalho Ctrl+K fica com a busca do site; no seu app, deixe ligado.
      shortcut={false}
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
          Buscar ação
        </Button>
      }
    />
  );
}
```

```tsx title="comandos.tsx"
import { toast, type CommandGroupConfig } from "@geminexus/reactify";
import {
  FilePlusIcon,
  PrinterIcon,
  SendIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

// Os comandos da loja, em grupos. O atalho só aparece: quem o escuta é o app.
export const commands: CommandGroupConfig[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    items: [
      {
        id: "criar-pedido",
        label: "Criar pedido",
        icon: <ShoppingCartIcon aria-hidden />,
        shortcut: ["Ctrl", "Shift", "N"],
        keywords: ["novo", "adicionar"],
        onSelect: () => toast("Pedido #4822 criado como rascunho"),
      },
      {
        id: "despachar",
        label: "Despachar pedidos separados",
        icon: <SendIcon aria-hidden />,
        onSelect: () => toast.success("6 pedidos despachados"),
      },
      {
        id: "imprimir",
        label: "Imprimir etiquetas",
        icon: <PrinterIcon aria-hidden />,
        shortcut: ["Ctrl", "P"],
        onSelect: () => toast("Etiquetas enviadas à impressora"),
      },
    ],
  },
  {
    id: "loja",
    label: "Loja",
    items: [
      {
        id: "importar",
        label: "Importar produtos",
        icon: <FilePlusIcon aria-hidden />,
        keywords: ["planilha", "csv", "upload"],
        onSelect: () => toast("Escolha a planilha de produtos"),
      },
      {
        id: "equipe",
        label: "Gerenciar equipe",
        icon: <UsersIcon aria-hidden />,
        onSelect: () => toast("Equipe: 4 pessoas"),
      },
      {
        id: "configuracoes",
        label: "Abrir configurações",
        icon: <SettingsIcon aria-hidden />,
        shortcut: ["Ctrl", ","],
        keywords: ["preferências", "ajustes"],
        onSelect: () => toast("Configurações da loja"),
      },
    ],
  },
];
```

#### Descrição, sinônimos e motivo

Cada comando é uma `ActionConfig`. `description` é a segunda linha e entra na busca; `keywords` são sinônimos nunca mostrados ("apagar" acha Excluir). O `disabled` com texto mostra o motivo no lugar da descrição, e o `confirm` pergunta antes de rodar. O `onSelect` que devolve uma promessa deixa o comando em andamento até ela terminar e, se rejeitar, o kit avisa o erro (`successMessage` avisa o fim bom). O `destructive` pinta o comando no tom de erro e o leva para o fim do grupo (e dos Recentes). Com o `label` em nó, o `textValue` é o texto da busca e o nome do comando; o título do grupo também aceita nó. `itemProps` põe eventos e `data-*` em cada comando, `slotProps.listItem` ajusta o conteúdo dele, `slots.item` o troca (com `renderDefault`), e props nativas e `ref` vão ao quadro do diálogo. Busque "boleto" ou "apagar".

```tsx title="descricao-e-motivo.tsx"
import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { CopyIcon, FileTextIcon, ReceiptIcon, Trash2Icon } from "lucide-react";

function DescriptionAndReason() {
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar ação na fatura…"
      trigger={<Button variant="outlined">Ações da fatura FAT-0931</Button>}
      groups={[
        {
          id: "fatura",
          label: "Fatura FAT-0931",
          items: [
            {
              id: "segunda-via",
              label: "Emitir segunda via",
              description: "Boleto novo com vencimento em 3 dias úteis",
              icon: <ReceiptIcon aria-hidden />,
              keywords: ["boleto", "reemitir"],
              onSelect: () => toast.success("Segunda via enviada ao cliente"),
            },
            {
              id: "duplicar",
              label: "Duplicar fatura",
              description: "Copia os itens para uma fatura em rascunho",
              icon: <CopyIcon aria-hidden />,
              onSelect: () => toast("Fatura FAT-0954 criada como rascunho"),
            },
            {
              id: "nota",
              label: "Emitir nota fiscal",
              icon: <FileTextIcon aria-hidden />,
              // Com motivo, a segunda linha diz por que não dá.
              disabled: "A nota sai depois que o pagamento cair.",
              onSelect: () => {},
            },
            {
              id: "excluir",
              label: "Excluir fatura",
              icon: <Trash2Icon aria-hidden />,
              destructive: true,
              keywords: ["apagar", "remover"],
              confirm: {
                title: "Excluir a fatura FAT-0931?",
                description: "Os itens e o histórico de cobrança se perdem.",
              },
              onSelect: () => toast("Fatura FAT-0931 excluída"),
            },
          ],
        },
      ]}
    />
  );
}
```

#### Recentes

`recent` recebe os ids do mais novo ao mais antigo: eles vão ao grupo Recentes, no topo, e saem do grupo de origem. Execute um comando e abra de novo.

```tsx title="recentes.tsx"
import { Button, CommandPalette } from "@geminexus/reactify";
import { useState } from "react";

import { commands } from "./comandos";

function RecentCommands() {
  // Do mais novo ao mais antigo; cada comando escolhido vai para o topo.
  const [recent, setRecent] = useState(["imprimir", "configuracoes"]);
  const remember = (id: string) =>
    setRecent((current) => [id, ...current.filter((other) => other !== id)].slice(0, 3));
  return (
    <CommandPalette
      shortcut={false}
      recent={recent}
      groups={commands.map((group) => ({
        ...group,
        items: group.items.map((item) =>
          item.href === undefined
            ? {
                ...item,
                onSelect: () => {
                  item.onSelect?.();
                  remember(item.id);
                },
              }
            : item,
        ),
      }))}
      trigger={<Button variant="outlined">Abrir a paleta</Button>}
    />
  );
}
```

```tsx title="comandos.tsx"
import { toast, type CommandGroupConfig } from "@geminexus/reactify";
import {
  FilePlusIcon,
  PrinterIcon,
  SendIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

// Os comandos da loja, em grupos. O atalho só aparece: quem o escuta é o app.
export const commands: CommandGroupConfig[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    items: [
      {
        id: "criar-pedido",
        label: "Criar pedido",
        icon: <ShoppingCartIcon aria-hidden />,
        shortcut: ["Ctrl", "Shift", "N"],
        keywords: ["novo", "adicionar"],
        onSelect: () => toast("Pedido #4822 criado como rascunho"),
      },
      {
        id: "despachar",
        label: "Despachar pedidos separados",
        icon: <SendIcon aria-hidden />,
        onSelect: () => toast.success("6 pedidos despachados"),
      },
      {
        id: "imprimir",
        label: "Imprimir etiquetas",
        icon: <PrinterIcon aria-hidden />,
        shortcut: ["Ctrl", "P"],
        onSelect: () => toast("Etiquetas enviadas à impressora"),
      },
    ],
  },
  {
    id: "loja",
    label: "Loja",
    items: [
      {
        id: "importar",
        label: "Importar produtos",
        icon: <FilePlusIcon aria-hidden />,
        keywords: ["planilha", "csv", "upload"],
        onSelect: () => toast("Escolha a planilha de produtos"),
      },
      {
        id: "equipe",
        label: "Gerenciar equipe",
        icon: <UsersIcon aria-hidden />,
        onSelect: () => toast("Equipe: 4 pessoas"),
      },
      {
        id: "configuracoes",
        label: "Abrir configurações",
        icon: <SettingsIcon aria-hidden />,
        shortcut: ["Ctrl", ","],
        keywords: ["preferências", "ajustes"],
        onSelect: () => toast("Configurações da loja"),
      },
    ],
  },
];
```

### Eventos

#### onSearchChange e busca no servidor

Com `filter={false}`, a paleta mostra os grupos como vieram, e o app busca a cada tecla no `onSearchChange`. `loading` troca a lista por um esqueleto que anuncia Carregando, e o “nenhuma ação encontrada” espera. Busque “sao paulo”.

```tsx title="busca-no-servidor.tsx"
import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { UserIcon } from "lucide-react";
import { useRef, useState } from "react";

import { searchCustomers, customers } from "./clientes";

function ServerSearch() {
  const [matches, setMatches] = useState(customers);
  const [searching, setSearching] = useState(false);
  // Só a última busca vale: a resposta de uma busca antiga é ignorada.
  const latest = useRef("");
  const search = async (query: string) => {
    latest.current = query;
    setSearching(true);
    const result = await searchCustomers(query);
    if (latest.current !== query) return;
    setMatches(result);
    setSearching(false);
  };
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar cliente…"
      trigger={<Button variant="outlined">Buscar cliente</Button>}
      filter={false}
      loading={searching}
      onSearchChange={search}
      groups={[
        {
          id: "clientes",
          label: "Clientes",
          items: matches.map((customer) => ({
            id: customer.id,
            label: customer.name,
            description: customer.city,
            icon: <UserIcon aria-hidden />,
            onSelect: () => toast(`Ficha de ${customer.name}`),
          })),
        },
      ]}
    />
  );
}
```

```ts title="clientes.ts"
// Os clientes da loja, como o servidor os devolveria.
export const customers = [
  { id: "ana", name: "Ana Beatriz Costa", city: "Campinas, SP" },
  { id: "bruno", name: "Bruno Almeida", city: "Belo Horizonte, MG" },
  { id: "carla", name: "Carla Mendes Ribeiro", city: "Recife, PE" },
  { id: "diego", name: "Diego Fernandes", city: "Porto Alegre, RS" },
  { id: "elisa", name: "Elisa Nogueira", city: "Curitiba, PR" },
  { id: "fabio", name: "Fábio Souza", city: "Salvador, BA" },
  { id: "mariana", name: "Mariana Araújo", city: "São Paulo, SP" },
];

/** Sem caixa nem acento, como o banco de verdade faria. */
const normalized = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** A busca no "servidor": leva 600 ms e devolve os clientes que casam. */
export function searchCustomers(query: string) {
  return new Promise<typeof customers>((resolve) =>
    setTimeout(
      () =>
        resolve(
          customers.filter((customer) =>
            normalized(`${customer.name} ${customer.city}`).includes(normalized(query.trim())),
          ),
        ),
      600,
    ),
  );
}
```

### Exemplos

#### Busca global do app

A paleta na barra do app, com o atalho ligado: clique no quadro e aperte Ctrl+K. O grupo Ir para leva às páginas por `href`, pelo `linkRenderer` do `KitProvider`, e a página aberta sai da lista (`show`).

```tsx title="busca-global.tsx"
import {
  AppBar,
  Button,
  CommandPalette,
  KitProvider,
  Page,
  type CommandGroupConfig,
  type LinkRenderer,
} from "@geminexus/reactify";
import {
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  SearchIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react";
import { useCallback, useState } from "react";

import { commands } from "./comandos";

const pages = [
  { href: "/inicio", title: "Início", icon: <HouseIcon aria-hidden /> },
  { href: "/pedidos", title: "Pedidos", icon: <PackageIcon aria-hidden /> },
  { href: "/entregas", title: "Entregas", icon: <TruckIcon aria-hidden /> },
  { href: "/faturas", title: "Faturas", icon: <FileTextIcon aria-hidden /> },
];

function GlobalSearch() {
  // A rota do app; no seu app, ela vem do router.
  const [path, setPath] = useState("/pedidos");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  const goTo: CommandGroupConfig = {
    id: "ir-para",
    label: "Ir para",
    items: pages.map((page) => ({
      id: page.href,
      label: page.title,
      icon: page.icon,
      href: page.href,
      // A página aberta sai da lista: não há para onde ir.
      show: page.href !== path,
    })),
  };
  const current = pages.find((page) => page.href === path);
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <div className="flex h-full flex-col">
        <AppBar
          brand={
            <span className="flex items-center gap-2 text-ui font-semibold">
              <StoreIcon aria-hidden className="size-5 text-primary" />
              Loja Aurora
            </span>
          }
          actions={
            <CommandPalette
              groups={[goTo, ...commands]}
              trigger={
                <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
                  Buscar
                </Button>
              }
            />
          }
        />
        <Page
          title={current?.title}
          description="Ctrl+K (⌘K no Mac) abre a busca de qualquer ponto."
        >
          <p className="text-meta text-muted-foreground">
            Rota: <code className="font-mono">{path}</code>
          </p>
        </Page>
      </div>
    </KitProvider>
  );
}
```

```tsx title="comandos.tsx"
import { toast, type CommandGroupConfig } from "@geminexus/reactify";
import {
  FilePlusIcon,
  PrinterIcon,
  SendIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

// Os comandos da loja, em grupos. O atalho só aparece: quem o escuta é o app.
export const commands: CommandGroupConfig[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    items: [
      {
        id: "criar-pedido",
        label: "Criar pedido",
        icon: <ShoppingCartIcon aria-hidden />,
        shortcut: ["Ctrl", "Shift", "N"],
        keywords: ["novo", "adicionar"],
        onSelect: () => toast("Pedido #4822 criado como rascunho"),
      },
      {
        id: "despachar",
        label: "Despachar pedidos separados",
        icon: <SendIcon aria-hidden />,
        onSelect: () => toast.success("6 pedidos despachados"),
      },
      {
        id: "imprimir",
        label: "Imprimir etiquetas",
        icon: <PrinterIcon aria-hidden />,
        shortcut: ["Ctrl", "P"],
        onSelect: () => toast("Etiquetas enviadas à impressora"),
      },
    ],
  },
  {
    id: "loja",
    label: "Loja",
    items: [
      {
        id: "importar",
        label: "Importar produtos",
        icon: <FilePlusIcon aria-hidden />,
        keywords: ["planilha", "csv", "upload"],
        onSelect: () => toast("Escolha a planilha de produtos"),
      },
      {
        id: "equipe",
        label: "Gerenciar equipe",
        icon: <UsersIcon aria-hidden />,
        onSelect: () => toast("Equipe: 4 pessoas"),
      },
      {
        id: "configuracoes",
        label: "Abrir configurações",
        icon: <SettingsIcon aria-hidden />,
        shortcut: ["Ctrl", ","],
        keywords: ["preferências", "ajustes"],
        onSelect: () => toast("Configurações da loja"),
      },
    ],
  },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Ctrl` `K` | Abre e fecha a paleta (⌘K no Mac), também num campo de texto. |
| `↑` `↓` | Passa de comando em comando. |
| `Enter` | Executa o comando ativo e fecha a paleta. |
| `Esc` | Fecha a paleta; o foco volta para onde estava. |

- A paleta é um diálogo modal; a busca é um `combobox` ligado à lista de opções.
- O comando desabilitado com motivo lê o motivo como descrição.
- O carregando é anunciado (“Carregando”).
- No celular, a caixa fica no alto da tela, longe do teclado virtual.

## Quando usar e quando não usar

Use para dar acesso rápido a ações e páginas de um app com muitas telas.

- Para as ações de um item, use o **ActionMenu**.
- A paleta não substitui a navegação visível: ela é um atalho.

## Veja também

- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md)
- [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md)
