# ContextMenu

As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista.

```tsx
import { ContextMenu } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `actions` (obrigatória) | `ReadonlyArray<ActionConfig>` | — | Ações do menu, no mesmo formato do `ActionMenu` (`ActionConfig`): `show`, `disabled` com motivo, `destructive` (no fim, separada), `loading`, `confirm` e `href`. |
| `children` (obrigatória) | `ReactElement` | — | A área que abre o menu pelo clique direito ou pelo toque longo (a linha do pedido, o cartão do arquivo). Deve ser um elemento DOM (`<div>`, `<li>`), ou um componente que repasse props e ref ao elemento: é nele que o menu liga os eventos. Deixe a área focável (`tabIndex={0}`) para Shift+F10 e a tecla de menu abrirem o menu no Windows e no Linux. No macOS e no leitor de tela, o caminho é um `ActionMenu` à vista com as mesmas ações; com ele na área, tire o `tabIndex` dela, para não somar duas paradas de Tab por linha. |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada item (`ActionItemPropsFn`), como no `ActionMenu`: o kit vence no estado do item; classes somam; o clique do kit roda antes do seu. @example itemProps={(action) => ({ "data-testid": `acao-${action.id}` })} |
| `open` | `boolean` | — | Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão: `false`. |
| `disabled` | `boolean` | — | Desliga o menu: o clique direito volta a abrir o menu do navegador. |
| `className` | `string` | — | Classes extras na área que abre o menu. |
| `classNames` | `ClassNames<ContextMenuPart>` | — | Classes por parte (`contextMenuParts`); somam às do kit e às dos padrões. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o ativador, um item escolhido, Esc, clique fora). |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.popup`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: a ação apaga ou interrompe (`destructive`); `default`: as demais.
  - `data-disabled`: A ação não roda: `disabled` (com ou sem motivo) ou `loading`.
- `classNames.icon`
- `classNames.reason`
- `classNames.separator`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContextMenuPart](https://geminexus.github.io/Reactify/api/tipos/ContextMenuPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Guia

### Props

#### Atalho do menu à vista

O clique direito não se descobre e o leitor de tela não sabe que há menu: a linha mantém o `ActionMenu` com as mesmas ações, e a área fica sem `tabIndex`, para não somar duas paradas de Tab por linha.

```tsx title="linhas-de-pedido.tsx"
import { ActionMenu, Chip, ContextMenu } from "@geminexus/reactify";

import { acoesDoPedido } from "./acoes";

const pedidos = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, separado: true },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, separado: false },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, separado: true },
];

function PedidosDoDia() {
  return (
    <ul className="m-0 flex w-full list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
      {pedidos.map((pedido) => {
        const acoes = acoesDoPedido(pedido.codigo, pedido.separado);
        return (
          // Clique direito (ou toque longo) na linha abre as mesmas ações do
          // menu à vista, que segue como o caminho do teclado e do leitor de tela.
          <ContextMenu key={pedido.codigo} actions={acoes}>
            <li className="flex items-center gap-3 py-2 ps-4 pe-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="m-0 font-semibold tabular-nums">{pedido.codigo}</p>
                  <Chip
                    variant="tonal"
                    color={pedido.separado ? "success" : "warning"}
                    density="compact"
                  >
                    {pedido.separado ? "Separado" : "Em separação"}
                  </Chip>
                </div>
                <p className="m-0 text-meta text-muted-foreground">
                  {pedido.cliente} · <span className="tabular-nums">{pedido.itens}</span> itens
                </p>
              </div>
              <ActionMenu label={`Ações do pedido ${pedido.codigo}`} actions={acoes} />
            </li>
          </ContextMenu>
        );
      })}
    </ul>
  );
}
```

```tsx title="acoes.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react";

/** As ações de um pedido: as mesmas no menu à vista e no clique direito. */
export function acoesDoPedido(codigo: string, separado: boolean): ActionConfig[] {
  return [
    {
      id: "editar",
      label: "Editar pedido",
      icon: <PencilIcon aria-hidden />,
      onSelect: () => toast(`Editando o pedido ${codigo}`),
    },
    {
      id: "duplicar",
      label: "Duplicar",
      icon: <CopyIcon aria-hidden />,
      onSelect: () => toast(`Cópia de ${codigo} criada como rascunho`),
    },
    {
      id: "etiqueta",
      label: "Imprimir etiqueta",
      icon: <PrinterIcon aria-hidden />,
      disabled: separado ? false : "O pedido ainda não foi separado.",
      onSelect: () => toast(`Imprimindo a etiqueta de ${codigo}`),
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: {
        title: `Cancelar o pedido ${codigo}?`,
        description: "Os itens voltam ao estoque e o cliente recebe o aviso.",
        confirmLabel: "Cancelar pedido",
      },
      onSelect: () => toast.success(`Pedido ${codigo} cancelado`),
    },
  ];
}

/** As ações de um arquivo anexado. */
export function acoesDoArquivo(nome: string): ActionConfig[] {
  return [
    {
      id: "baixar",
      label: "Baixar",
      icon: <DownloadIcon aria-hidden />,
      onSelect: () => toast(`Baixando ${nome}`),
    },
    {
      id: "excluir",
      label: "Excluir arquivo",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: { title: `Excluir ${nome}?`, description: "O arquivo sai do pedido." },
      onSelect: () => toast.success(`${nome} excluído`),
    },
  ];
}
```

#### Área focável

Sem menu à vista, deixe a área focável (`tabIndex={0}`): Shift+F10 e a tecla de menu abrem o menu no Windows e no Linux. O `children` precisa ser um elemento DOM, ou um componente que repasse props e ref.

```tsx title="arquivos.tsx"
import { ContextMenu, useFormat } from "@geminexus/reactify";
import { FileImageIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

import { acoesDoArquivo } from "./acoes";

const arquivos = [
  { nome: "nota-fiscal-1042.pdf", bytes: 186_368, icone: <FileTextIcon aria-hidden /> },
  { nome: "comprovante.jpg", bytes: 1_468_006, icone: <FileImageIcon aria-hidden /> },
  { nome: "itens-do-pedido.xlsx", bytes: 36_864, icone: <FileSpreadsheetIcon aria-hidden /> },
];

function AnexosDoPedido() {
  const { formatBytes } = useFormat();
  return (
    <ul className="m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3 p-0">
      {arquivos.map((arquivo) => {
        const tamanho = formatBytes(arquivo.bytes);
        return (
          <ContextMenu key={arquivo.nome} actions={acoesDoArquivo(arquivo.nome)}>
            {/* Focável: Shift+F10 e a tecla de menu abrem o menu no Windows e no Linux. */}
            <li
              tabIndex={0}
              className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 focus-visible:focus-outline [&_svg]:size-6 [&_svg]:text-muted-foreground"
            >
              {arquivo.icone}
              <span className="font-mono text-meta break-all">{arquivo.nome}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{tamanho}</span>
            </li>
          </ContextMenu>
        );
      })}
    </ul>
  );
}
```

```tsx title="acoes.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react";

/** As ações de um pedido: as mesmas no menu à vista e no clique direito. */
export function acoesDoPedido(codigo: string, separado: boolean): ActionConfig[] {
  return [
    {
      id: "editar",
      label: "Editar pedido",
      icon: <PencilIcon aria-hidden />,
      onSelect: () => toast(`Editando o pedido ${codigo}`),
    },
    {
      id: "duplicar",
      label: "Duplicar",
      icon: <CopyIcon aria-hidden />,
      onSelect: () => toast(`Cópia de ${codigo} criada como rascunho`),
    },
    {
      id: "etiqueta",
      label: "Imprimir etiqueta",
      icon: <PrinterIcon aria-hidden />,
      disabled: separado ? false : "O pedido ainda não foi separado.",
      onSelect: () => toast(`Imprimindo a etiqueta de ${codigo}`),
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: {
        title: `Cancelar o pedido ${codigo}?`,
        description: "Os itens voltam ao estoque e o cliente recebe o aviso.",
        confirmLabel: "Cancelar pedido",
      },
      onSelect: () => toast.success(`Pedido ${codigo} cancelado`),
    },
  ];
}

/** As ações de um arquivo anexado. */
export function acoesDoArquivo(nome: string): ActionConfig[] {
  return [
    {
      id: "baixar",
      label: "Baixar",
      icon: <DownloadIcon aria-hidden />,
      onSelect: () => toast(`Baixando ${nome}`),
    },
    {
      id: "excluir",
      label: "Excluir arquivo",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: { title: `Excluir ${nome}?`, description: "O arquivo sai do pedido." },
      onSelect: () => toast.success(`${nome} excluído`),
    },
  ];
}
```

#### Desabilitado

Com `disabled`, o clique direito volta a abrir o menu do navegador. Sem ação visível, o menu também não abre. As ações e o `itemProps` são os mesmos do `ActionMenu`.

```tsx title="desabilitado.tsx"
import { ContextMenu, SwitchField } from "@geminexus/reactify";
import { useState } from "react";

import { acoesDoPedido } from "./acoes";

function EdicaoBloqueada() {
  const [fechado, setFechado] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SwitchField label="Caixa do dia fechado" value={fechado} onChange={setFechado} />
      {/* Com `disabled`, o clique direito volta a abrir o menu do navegador. */}
      <ContextMenu actions={acoesDoPedido("PED-1045", true)} disabled={fechado}>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="m-0 font-semibold tabular-nums">PED-1045</p>
          <p className="m-0 text-meta text-muted-foreground">
            {fechado
              ? "Caixa fechado: o pedido não muda até amanhã."
              : "Clique com o botão direito para ver as ações."}
          </p>
        </div>
      </ContextMenu>
    </div>
  );
}
```

```tsx title="acoes.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react";

/** As ações de um pedido: as mesmas no menu à vista e no clique direito. */
export function acoesDoPedido(codigo: string, separado: boolean): ActionConfig[] {
  return [
    {
      id: "editar",
      label: "Editar pedido",
      icon: <PencilIcon aria-hidden />,
      onSelect: () => toast(`Editando o pedido ${codigo}`),
    },
    {
      id: "duplicar",
      label: "Duplicar",
      icon: <CopyIcon aria-hidden />,
      onSelect: () => toast(`Cópia de ${codigo} criada como rascunho`),
    },
    {
      id: "etiqueta",
      label: "Imprimir etiqueta",
      icon: <PrinterIcon aria-hidden />,
      disabled: separado ? false : "O pedido ainda não foi separado.",
      onSelect: () => toast(`Imprimindo a etiqueta de ${codigo}`),
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: {
        title: `Cancelar o pedido ${codigo}?`,
        description: "Os itens voltam ao estoque e o cliente recebe o aviso.",
        confirmLabel: "Cancelar pedido",
      },
      onSelect: () => toast.success(`Pedido ${codigo} cancelado`),
    },
  ];
}

/** As ações de um arquivo anexado. */
export function acoesDoArquivo(nome: string): ActionConfig[] {
  return [
    {
      id: "baixar",
      label: "Baixar",
      icon: <DownloadIcon aria-hidden />,
      onSelect: () => toast(`Baixando ${nome}`),
    },
    {
      id: "excluir",
      label: "Excluir arquivo",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: { title: `Excluir ${nome}?`, description: "O arquivo sai do pedido." },
      onSelect: () => toast.success(`${nome} excluído`),
    },
  ];
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Shift+F10` `Menu` | Na área focada, abre o menu (Windows e Linux). |
| `↑` `↓` | Passa de item em item. |
| `Enter` | Roda a ação (ou abre a confirmação). |
| `Esc` | Fecha o menu. |

- No macOS e no leitor de tela, o caminho é um `ActionMenu` à vista com as mesmas ações.
- No toque, o menu abre ao segurar o dedo na área.
- O motivo do item bloqueado é a descrição acessível dele.

## Quando usar e quando não usar

Use como atalho em listas e grades de registros, onde o clique direito poupa uma ida ao menu.

- Nunca como o único caminho para uma ação: deixe-a à vista num **ActionMenu** ou num **Button**.

## Veja também

- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md)
- [ActionBar](https://geminexus.github.io/Reactify/componentes/action-bar.md)
