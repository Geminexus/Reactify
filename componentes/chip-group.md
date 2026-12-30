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
| `size` (aceita breakpoint) | `Responsive<ChipSize>` | — | Tamanho de cada chip: `md` (padrão) ou `lg`, a altura do `Button` `lg`, para chips tocados no celular. Aceita valor por breakpoint (`{ base: "lg", md: "md" }`). |
| `wrap` (aceita breakpoint) | `Responsive<boolean>` | — | Quebra os chips em linhas (`true`, o padrão) ou os põe numa linha só que rola de lado (`false`), com os chips no tamanho deles e as pontas esmaecidas onde há chip escondido. Aceita valor por breakpoint, resolvido por CSS: `{ mobile: false }` rola no celular e quebra acima dele. Para a linha encostar nas bordas da tela, desfaça o respiro da página no `className` (`-mx-4 px-4`): a rolagem vai até a borda e o primeiro chip fica alinhado ao texto. @example <ChipGroup label="Gênero" items={genres} wrap={{ mobile: false }} /> |
| `disabled` | `boolean` | `false` | Bloqueia o grupo todo. |
| `itemProps` | `(item: ChipGroupItem, state: ChipGroupItemState) => ItemDomProps \| undefined` | — | Props do botão de cada chip: marcar para teste, medir, pré-carregar. O kit vence nos atributos que ele põe (`aria-pressed`, `aria-describedby`, `data-*` dos `States`); `className` e `style` somam; os eventos encadeiam, o do kit primeiro. @example itemProps={(item) => ({ "data-testid": `status-${item.value}` })} |
| `slotProps` | `SlotProps<ChipGroupSlotProps>` | — | Props da subpeça `chip` (`ChipGroupSlotProps`), somadas às do grupo. |
| `slots` | `Slots<{ chip: ChipGroupChipSlotVars; }>` | — | O chip inteiro (`chip`): recebe `{ item, pressed, disabled, props }` e o `renderDefault`, o `Chip` do kit, para embrulhá-lo ou somar um selo. Sem chamá-lo, o app desenha o dele: espalhe `props` no seu `<button>` para ele seguir marcando, com o foco das setas e o nome do chip. @example slots={{ chip: ({ item, props }) => <button {...props} className="size-8 rounded-full" style={{ background: cores[item.value] }} /> }} |
| `className` | `string` | — | Classes do grupo (a raiz). |
| `classNames` | `ClassNames<ChipGroupPart>` | — | Classes por parte (`chipGroupParts`): `chip` (cada chip). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string[]) => void` | Chamado com a lista nova a cada mudança. |

### Slots

- `slots.chip`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChipGroupChipSlotVars>`

### Partes

- `classNames.chip`
  - `data-variant` (`"flat" | "tonal" | "outlined" | "text" | "plain" | "solo" | "stamp"`): O estilo do chip em vigor: o do grupo, ou `tonal` quando escolhido.
  - `data-color`: O papel do chip em vigor: `neutral` solto, o `color` do grupo quando escolhido.
  - `data-pressed`: Chip escolhido.
  - `data-selected`: Chip escolhido num grupo `filter` (com o ✓).
  - `data-disabled`: Chip bloqueado (`disabled` do item ou do grupo).
- `classNames.count`

Tipos do kit citados: [ChipGroupChipSlotVars](https://geminexus.github.io/Reactify/api/tipos/ChipGroupChipSlotVars.md), [ChipGroupItem](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItem.md), [ChipGroupItemState](https://geminexus.github.io/Reactify/api/tipos/ChipGroupItemState.md), [ChipGroupPart](https://geminexus.github.io/Reactify/api/tipos/ChipGroupPart.md), [ChipGroupSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipGroupSlotProps.md), [ChipSize](https://geminexus.github.io/Reactify/api/tipos/ChipSize.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.chip`: Chip
- `classNames.count`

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

Sem `multiple`, marcar um desmarca o outro; `mandatory` não deixa desmarcar o último. Para a escolha de um só, o helper `useSingleValue(valor, setValor)` devolve o `value` e o `onValueChange` prontos para espalhar: o app guarda um valor simples, sem lista. O chip com texto em `disabled` segue nas setas e mostra o motivo no mouse, no foco e no toque.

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

Os chips quebram de linha quando não cabem, em qualquer largura: nenhum fica escondido nem cortado. O `label` aceita nó (um contador ao lado do nome) com `textValue` como nome acessível; `itemProps` põe eventos e `data-*` em cada botão e `slotProps.chip` ajusta o `Chip` de dentro.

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

#### Amostra de cor

O `color` do item desenha um ponto na cor exata antes do rótulo: o sólido do tom ou a cor livre. `slots.chip` troca o chip inteiro: com `renderDefault`, embrulha o do kit; sem ele, o desenho do app espalha as `props` do botão e segue marcando, com as setas e o nome do chip.

```tsx title="amostra-de-cor.tsx"
import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

const cores: ChipGroupItem[] = [
  { value: "grafite", label: "Grafite", color: "#374151" },
  { value: "areia", label: "Areia", color: "#d6c7a1" },
  { value: "oceano", label: "Oceano", color: "#1d4ed8" },
  { value: "musgo", label: "Musgo", color: "#3f6212" },
  { value: "marca", label: "Cor da marca", color: "primary" },
];

const hex: Record<string, string> = {
  grafite: "#374151",
  areia: "#d6c7a1",
  oceano: "#1d4ed8",
  musgo: "#3f6212",
  marca: "var(--primary)",
};

function AmostraDeCor() {
  return (
    <div className="flex flex-col gap-6">
      {/* O `color` do item desenha o ponto na cor exata, também no marcado. */}
      <ChipGroup label="Cor da caneca" items={cores} mandatory defaultValue={["oceano"]} />
      {/* `slots.chip` troca o chip inteiro: a amostra redonda leva as `props`
          do botão e segue marcando, com as setas e o nome da cor. O marcado é
          o anel duplo colado; o foco, o contorno mais afastado. */}
      <ChipGroup
        label="Cor da tampa"
        items={cores}
        mandatory
        defaultValue={["grafite"]}
        slots={{
          chip: ({ item, props }) => (
            <button
              {...props}
              type="button"
              className="size-9 rounded-full ring-1 ring-foreground/30 ring-inset aria-pressed:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-ring"
              style={{ background: hex[item.value] }}
            />
          ),
        }}
      />
    </div>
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
