# ChipGroup

Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem.

```tsx
import { ChipGroup } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `ReadonlyArray<ChipGroupItem>` | — | Os chips, na ordem em que aparecem. |
| `value` | `ReadonlyArray<string>` | — | Valores marcados (controlado). |
| `defaultValue` | `ReadonlyArray<string>` | — | Valores marcados no início (não controlado). Padrão: nenhum. |
| `multiple` | `boolean` | `false` | Marca vários chips ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). |
| `mandatory` | `boolean` | `false` | Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. |
| `filter` | `boolean` | `false` | Filtro: o chip marcado ganha o ✓ antes do rótulo. Padrão: `false`. |
| `label` (obrigatória) | `string` | — | Nome acessível do grupo ("Status do pedido"). |
| `variant` | `ChipVariant` | `"outlined"` | Estilo do chip solto; o marcado é sempre `tonal` no `color`. Padrão: `outlined`. |
| `color` | `KitColor` | `"primary"` | Papel da cor do chip marcado: um tom do kit ou uma cor livre. Padrão: `primary`. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura e espaçamento de cada chip. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `disabled` | `boolean` | `false` | Bloqueia o grupo todo. |
| `className` | `string` | — | Classes do grupo (a raiz). |
| `classNames` | `ClassNames<ChipGroupPart>` | — | Classes por parte (`chipGroupParts`): `chip` (cada chip). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string[]) => void` | Chamado com a lista nova a cada mudança. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.chip`
  - `data-pressed`: Chip escolhido.
  - `data-selected`: Chip escolhido num grupo `filter` (com o ✓).
  - `data-disabled`: Chip bloqueado (`disabled` do item ou do grupo).

Tipos do kit citados: [ChipGroupItem](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItem.md), [ChipGroupPart](https://geminexus.github.io/Reactify/api/tipos/ChipGroupPart.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Anatomia

- `className`: Raiz
- `classNames.chip`: Chip

## Guia

### Props

#### Filtro com vários

Com `filter`, o chip marcado ganha o ✓ antes do rótulo; com `multiple`, cada chip liga e desliga sozinho. O marcado fica `tonal` no `color`; o solto, no `variant`, em neutro.

```tsx title="filtro-de-status.tsx"
import { ChipGroup } from "@geminexus/reactify";

import { statusDoPedido } from "./pedidos";

function FiltroDeStatus() {
  return (
    // `filter` põe o ✓ no marcado; `multiple` deixa marcar vários status.
    <ChipGroup
      label="Status do pedido"
      items={statusDoPedido}
      defaultValue={["separacao", "transito"]}
      multiple
      filter
    />
  );
}
```

```ts title="pedidos.ts"
import type { ChipGroupItem } from "@geminexus/reactify";

export type Status = "aguardando" | "separacao" | "transito" | "entregue" | "cancelado";

export const statusDoPedido: ChipGroupItem[] = [
  { value: "aguardando", label: "Aguardando pagamento" },
  { value: "separacao", label: "Em separação" },
  { value: "transito", label: "Em trânsito" },
  { value: "entregue", label: "Entregue" },
  { value: "cancelado", label: "Cancelado" },
];

export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  status: Status;
}

export const pedidos: Pedido[] = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, status: "separacao" },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, status: "transito" },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, status: "aguardando" },
  { codigo: "PED-1045", cliente: "Empório Serra", itens: 9, status: "entregue" },
  { codigo: "PED-1046", cliente: "Açougue Boi de Ouro", itens: 3, status: "cancelado" },
  { codigo: "PED-1047", cliente: "Hortifruti da Praça", itens: 21, status: "transito" },
  { codigo: "PED-1048", cliente: "Livraria Página Um", itens: 14, status: "separacao" },
];
```

#### Um por vez, com motivo

Sem `multiple`, marcar um desmarca o outro; `mandatory` não deixa desmarcar o último. O chip com texto em `disabled` segue nas setas e mostra o motivo no mouse, no foco e no toque.

```tsx title="tamanho.tsx"
import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

const tamanhos: ChipGroupItem[] = [
  { value: "p", label: "P" },
  { value: "m", label: "M" },
  { value: "g", label: "G" },
  { value: "gg", label: "GG", disabled: "Sem estoque; chega dia 15." },
];

function TamanhoDaCamiseta() {
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 font-semibold">Camiseta básica algodão · azul-marinho</p>
      {/* Um tamanho por vez, e sempre um marcado; o GG diz por que está bloqueado. */}
      <ChipGroup
        label="Tamanho"
        items={tamanhos}
        defaultValue={["m"]}
        mandatory
        variant="outlined"
      />
    </div>
  );
}
```

#### Muitos chips

Os chips quebram de linha quando não cabem, em qualquer largura: nenhum fica escondido nem cortado.

```tsx title="categorias.tsx"
import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";
import {
  AppleIcon,
  BeefIcon,
  CakeSliceIcon,
  CoffeeIcon,
  CupSodaIcon,
  MilkIcon,
  SandwichIcon,
  SprayCanIcon,
  WheatIcon,
} from "lucide-react";

const categorias: ChipGroupItem[] = [
  { value: "mercearia", label: "Mercearia", icon: <WheatIcon aria-hidden /> },
  { value: "hortifruti", label: "Hortifrúti", icon: <AppleIcon aria-hidden /> },
  { value: "acougue", label: "Açougue", icon: <BeefIcon aria-hidden /> },
  { value: "laticinios", label: "Laticínios e frios", icon: <MilkIcon aria-hidden /> },
  { value: "padaria", label: "Padaria", icon: <SandwichIcon aria-hidden /> },
  { value: "confeitaria", label: "Confeitaria", icon: <CakeSliceIcon aria-hidden /> },
  { value: "bebidas", label: "Bebidas", icon: <CupSodaIcon aria-hidden /> },
  { value: "cafes", label: "Cafés e chás", icon: <CoffeeIcon aria-hidden /> },
  { value: "limpeza", label: "Limpeza", icon: <SprayCanIcon aria-hidden /> },
];

function CategoriasDoEstoque() {
  return (
    // Os chips quebram de linha quando não cabem: nenhum fica escondido.
    <ChipGroup
      className="max-w-xl"
      label="Categorias do estoque"
      items={categorias}
      defaultValue={["mercearia", "bebidas"]}
      multiple
      filter
    />
  );
}
```

### Exemplos

#### Filtrar os pedidos

O `onValueChange` recebe a lista dos valores marcados. Com `value`, a tela guarda os status e filtra a `List`; sem nenhum marcado, mostra todos os pedidos.

```tsx title="lista-filtrada.tsx"
import { ChipGroup, List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useState } from "react";

import { pedidos, statusDoPedido } from "./pedidos";

function PedidosPorStatus() {
  const [status, setStatus] = useState<string[]>(["separacao", "transito"]);
  const { formatCount } = useFormat();
  // Sem status marcado, a lista mostra todos.
  const visiveis = status.length
    ? pedidos.filter((pedido) => status.includes(pedido.status))
    : pedidos;
  const rotulo = (valor: string) => statusDoPedido.find((item) => item.value === valor)?.label;
  return (
    <div className="flex w-full flex-col gap-3">
      <ChipGroup
        label="Filtrar por status"
        items={statusDoPedido}
        value={status}
        onValueChange={setStatus}
        multiple
        filter
      />
      <p className="m-0 text-meta text-muted-foreground" aria-live="polite">
        <span className="tabular-nums">{formatCount(visiveis.length)}</span> de{" "}
        <span className="tabular-nums">{formatCount(pedidos.length)}</span> pedidos
      </p>
      <List
        label="Pedidos"
        layout="media"
        divider="line"
        items={visiveis}
        render={(pedido) => ({
          id: pedido.codigo,
          title: pedido.cliente,
          description: `${pedido.codigo} · ${rotulo(pedido.status)}`,
          media: <PackageIcon aria-hidden />,
          details: <span className="tabular-nums">{pedido.itens} itens</span>,
        })}
      />
    </div>
  );
}
```

```ts title="pedidos.ts"
import type { ChipGroupItem } from "@geminexus/reactify";

export type Status = "aguardando" | "separacao" | "transito" | "entregue" | "cancelado";

export const statusDoPedido: ChipGroupItem[] = [
  { value: "aguardando", label: "Aguardando pagamento" },
  { value: "separacao", label: "Em separação" },
  { value: "transito", label: "Em trânsito" },
  { value: "entregue", label: "Entregue" },
  { value: "cancelado", label: "Cancelado" },
];

export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  status: Status;
}

export const pedidos: Pedido[] = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, status: "separacao" },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, status: "transito" },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, status: "aguardando" },
  { codigo: "PED-1045", cliente: "Empório Serra", itens: 9, status: "entregue" },
  { codigo: "PED-1046", cliente: "Açougue Boi de Ouro", itens: 3, status: "cancelado" },
  { codigo: "PED-1047", cliente: "Hortifruti da Praça", itens: 21, status: "transito" },
  { codigo: "PED-1048", cliente: "Livraria Página Um", itens: 14, status: "separacao" },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Entra no grupo e sai dele: uma parada só. |
| `←` `→` | Passa de chip em chip, inclusive o bloqueado com motivo. |
| `Enter` `Espaço` | Marca ou desmarca o chip em foco. |

- O grupo tem o papel `group` com o nome do `label`; cada chip é um botão com `aria-pressed`.
- O ✓ do filtro é decorativo: o estado sai do `aria-pressed`.
- O motivo do chip bloqueado é a descrição acessível.

## Quando usar e quando não usar

Use para filtrar uma lista por categorias ou para escolher entre opções curtas que podem ser muitas.

- Para poucas opções que trocam a forma de ver a tela, use o **ButtonToggle**.
- Para os filtros de uma tabela, com busca e campos, use o **TableFilters**.

## Veja também

- [ButtonToggle](https://geminexus.github.io/Reactify/componentes/button-toggle.md)
- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md)
