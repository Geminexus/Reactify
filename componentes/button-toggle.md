# ButtonToggle

Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado.

```tsx
import { ButtonToggle } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | Ref da moldura do grupo, junto de `className` e das demais props nativas. Quem rola é o trilho de dentro (`[data-slot=button-toggle-track]`), não a moldura. |
| `items` (obrigatória) | `ReadonlyArray<ButtonToggleItem>` | — | Os itens, na ordem em que aparecem. |
| `value` | `ReadonlyArray<string>` | — | Valores marcados (controlado). |
| `defaultValue` | `ReadonlyArray<string>` | — | Valores marcados no início (não controlado). Padrão: nenhum. |
| `multiple` | `boolean` | `false` | Marca vários itens ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). |
| `mandatory` | `boolean` | `false` | Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. |
| `iconOnly` (aceita breakpoint) | `Responsive<boolean>` | `false` | Só o ícone de cada item; o `label` vira o nome acessível e a dica. Aceita valor por breakpoint (`{ mobile: true }`: só ícones no celular), resolvido por JS: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `label` (obrigatória) | `string` | — | Nome acessível do grupo ("Exibição", "Período"). |
| `variant` | `ButtonToggleVariant` | `"outlined"` | Estilo do grupo. Padrão: `outlined`. |
| `block` (aceita breakpoint) | `Responsive<boolean>` | `false` | Largura toda, com os itens iguais (`flex-1`). Aceita valor por breakpoint (`block={{ mobile: true }}`), resolvido por CSS. Padrão: `false` (a largura do conteúdo). |
| `color` | `KitColor` | `"primary"` | Papel da cor do item marcado: um tom do kit ou uma cor livre. Padrão: `primary`. |
| `rounded` | `KitRounded` | — | Raio do grupo no lugar do raio do botão. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura: `compact` (32px), `default` (44px no celular, 36px na mesa) ou `comfortable`. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS. |
| `disabled` | `boolean` | — | Bloqueia o grupo todo. |
| `itemProps` | `(item: ButtonToggleItem, state: ButtonToggleItemState) => ItemDomProps \| undefined` | — | Props do botão de cada item: marcar para teste, medir, pré-carregar. O kit vence nos atributos que ele põe (`aria-pressed`, `aria-describedby`, `data-*` dos `States`); `className` e `style` somam; os eventos encadeiam, o do kit primeiro. @example itemProps={(item) => ({ "data-testid": `periodo-${item.value}` })} |
| `slotProps` | `SlotProps<ButtonToggleSlotProps>` | — | Props da subpeça `tooltip` (`ButtonToggleSlotProps`). |
| `className` | `string` | — | Classes do grupo (a raiz). |
| `classNames` | `ClassNames<ButtonTogglePart>` | — | Classes por parte (`buttonToggleParts`): `item` (cada botão), `pressed` (só o item marcado) e `icon` (a casa do ícone). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onScroll` | `UIEventHandler<HTMLDivElement>` | Chamado quando o trilho rola. O `scrollLeft` e o `currentTarget` do evento são do trilho (`[data-slot=button-toggle-track]`), não do `ref`. |
| `onValueChange` | `(value: string[]) => void` | Chamado com a lista nova a cada mudança. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-variant` (`"outlined" | "tonal" | "solo" | "text"`): O estilo do grupo em vigor (`variant`).
  - `data-color`: O papel em vigor (`color`): o tom do item escolhido.
  - `data-scroll-start`: Os itens não cabem e há item escondido antes da vista (o trilho rola).
  - `data-scroll-end`: Os itens não cabem e há item escondido depois da vista (o trilho rola).
- `classNames.track`
  - `data-scroll-start`: Os itens não cabem e há item escondido antes da vista (o trilho rola).
  - `data-scroll-end`: Os itens não cabem e há item escondido depois da vista (o trilho rola).
- `classNames.item`
  - `data-pressed`: Item escolhido.
  - `data-disabled`: Item bloqueado (`disabled` do item ou do grupo).
- `classNames.pressed`
- `classNames.indicator`
- `classNames.icon`
- `classNames.count`

Tipos do kit citados: [ButtonToggleItem](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleItem.md), [ButtonToggleItemState](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleItemState.md), [ButtonTogglePart](https://geminexus.github.io/Reactify/api/tipos/ButtonTogglePart.md), [ButtonToggleSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleSlotProps.md), [ButtonToggleVariant](https://geminexus.github.io/Reactify/api/tipos/ButtonToggleVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.track`: Trilho que rola
- `classNames.item`: Item
- `classNames.pressed`
- `classNames.indicator`: Marca deslizante
- `classNames.icon`: Ícone do item
- `classNames.count`

## Guia

### Props

#### Variante

O padrão, `"outlined"`, junta os itens num fio só; `tonal` põe o marcado em relevo sobre um trilho, para a barra de filtros, e a marca desliza até o item escolhido (no movimento reduzido, troca de uma vez; `classNames.indicator` a estiliza); `text` deixa só os botões.

```tsx title="variantes.tsx"
import { ButtonToggle } from "@geminexus/reactify";

import { periodos } from "./periodos";

function Variantes() {
  return (
    // `min-w-0 max-w-full`: a coluna não cresce além do quadro, e o trilho rola no celular.
    <div className="flex min-w-0 max-w-full flex-col items-start gap-4">
      <ButtonToggle label="Período (outlined)" items={periodos} defaultValue={["30"]} mandatory />
      <ButtonToggle
        label="Período (tonal)"
        variant="tonal"
        items={periodos}
        defaultValue={["30"]}
        mandatory
      />
      <ButtonToggle
        label="Período (text)"
        variant="text"
        items={periodos}
        defaultValue={["30"]}
        mandatory
      />
    </div>
  );
}
```

```ts title="periodos.ts"
import type { ButtonToggleItem } from "@geminexus/reactify";

export const periodos: ButtonToggleItem[] = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses", disabled: "Disponível no plano anual." },
];

/** Faturamento de cada período, em reais. */
export const faturamento: Record<string, { total: number; pedidos: number }> = {
  "7": { total: 18_420.5, pedidos: 64 },
  "30": { total: 81_937.2, pedidos: 287 },
  "90": { total: 236_110.9, pedidos: 842 },
};
```

#### Um, vários ou sempre um

Sem `multiple`, marcar um desmarca o outro; com ele, cada item liga e desliga sozinho. `mandatory` não deixa desmarcar o último: o alinhamento sempre tem um valor. Para a escolha de um só, o helper `useSingleValue(valor, setValor)` devolve o `value` e o `onValueChange` prontos para espalhar na peça: o app guarda um valor simples, sem lista nem `valor[0]`.

```tsx title="formatacao.tsx"
import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react";

const estilos: ButtonToggleItem[] = [
  { value: "negrito", label: "Negrito", icon: <BoldIcon aria-hidden /> },
  { value: "italico", label: "Itálico", icon: <ItalicIcon aria-hidden /> },
  { value: "sublinhado", label: "Sublinhado", icon: <UnderlineIcon aria-hidden /> },
];

const alinhamentos: ButtonToggleItem[] = [
  { value: "esquerda", label: "Alinhar à esquerda", icon: <AlignLeftIcon aria-hidden /> },
  { value: "centro", label: "Centralizar", icon: <AlignCenterIcon aria-hidden /> },
  { value: "direita", label: "Alinhar à direita", icon: <AlignRightIcon aria-hidden /> },
];

function DescricaoDoProduto() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Cada estilo liga e desliga sozinho. */}
      <ButtonToggle
        label="Estilo do texto"
        items={estilos}
        defaultValue={["negrito"]}
        multiple
        iconOnly
      />
      {/* Um alinhamento por vez, e sempre um marcado. */}
      <ButtonToggle
        label="Alinhamento do texto"
        items={alinhamentos}
        defaultValue={["esquerda"]}
        mandatory
        iconOnly
      />
    </div>
  );
}
```

#### Só ícone por breakpoint

`iconOnly={{ mobile: true }}` mostra só os ícones abaixo de 768px (`md`) e os rótulos acima; `itemProps` põe eventos e `data-*` no botão de cada item. O texto do `label` de cada item vira o nome acessível e a dica (com um nó no `label`, passe o `textValue`). A troca é por JS: no servidor vale a `base`, e os rótulos mudam na hidratação. Troque a largura na barra do quadro.

```tsx title="status-por-breakpoint.tsx"
import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import { PackageIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";

const status: ButtonToggleItem[] = [
  { value: "separacao", label: "Em separação", icon: <PackageIcon aria-hidden /> },
  { value: "transito", label: "Em trânsito", icon: <TruckIcon aria-hidden /> },
  { value: "faturadas", label: "Faturadas", icon: <ReceiptTextIcon aria-hidden /> },
];

function StatusDasEntregas() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3 p-4">
      <p className="m-0 font-semibold">Entregas de hoje</p>
      {/* Abaixo de 768px, só os ícones; o `label` de cada item vira o nome e a dica. */}
      <ButtonToggle
        label="Status das entregas"
        items={status}
        defaultValue={["transito"]}
        mandatory
        iconOnly={{ mobile: true }}
      />
    </div>
  );
}
```

#### Item desabilitado com motivo

Com texto em `disabled`, o item segue nas setas e mostra o motivo no mouse, no foco e no toque; a descrição acessível diz "Indisponível" e o motivo.

```tsx title="periodo-com-motivo.tsx"
import { ButtonToggle } from "@geminexus/reactify";

import { periodos } from "./periodos";

// Três períodos: o bloqueado fica à vista até no celular.
const opcoes = periodos.filter((periodo) => periodo.value !== "90");

function PeriodoDoRelatorio() {
  return (
    // "12 meses" segue nas setas e no Tab do grupo; o motivo abre no foco e no toque.
    <ButtonToggle
      label="Período do relatório"
      variant="tonal"
      items={opcoes}
      defaultValue={["30"]}
      mandatory
    />
  );
}
```

```ts title="periodos.ts"
import type { ButtonToggleItem } from "@geminexus/reactify";

export const periodos: ButtonToggleItem[] = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses", disabled: "Disponível no plano anual." },
];

/** Faturamento de cada período, em reais. */
export const faturamento: Record<string, { total: number; pedidos: number }> = {
  "7": { total: 18_420.5, pedidos: 64 },
  "30": { total: 81_937.2, pedidos: 287 },
  "90": { total: 236_110.9, pedidos: 842 },
};
```

#### Quando os itens não cabem

O grupo nunca corta um item em silêncio: sem largura, ele rola na horizontal e esmaece a ponta que esconde itens (`data-scroll-start` e `data-scroll-end`). O item marcado entra à vista ao abrir. Veja no Celular.

```tsx title="forma-de-entrega.tsx"
import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import { CalendarClockIcon, StoreIcon, TruckIcon } from "lucide-react";

const formas: ButtonToggleItem[] = [
  { value: "casa", label: "Entrega em casa", icon: <TruckIcon aria-hidden /> },
  { value: "agendada", label: "Entrega agendada", icon: <CalendarClockIcon aria-hidden /> },
  { value: "retirada", label: "Retirada na loja", icon: <StoreIcon aria-hidden /> },
];

function FormaDeEntrega() {
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="m-0 font-semibold">Como o cliente recebe o pedido?</p>
      <ButtonToggle label="Forma de entrega" items={formas} defaultValue={["retirada"]} mandatory />
    </div>
  );
}
```

### Eventos

#### onValueChange

Recebe a lista dos valores marcados (com um só, a lista de um). Com `value`, a tela guarda o período e troca o total:

```tsx title="faturamento-por-periodo.tsx"
import { ButtonToggle, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { faturamento, periodos } from "./periodos";

function FaturamentoPorPeriodo() {
  const [periodo, setPeriodo] = useState(["30"]);
  const { formatNumber, formatCount } = useFormat();
  const resumo = faturamento[periodo[0]];
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 font-semibold">Faturamento</p>
        <ButtonToggle
          label="Período do faturamento"
          variant="tonal"
          density="compact"
          items={periodos}
          value={periodo}
          onValueChange={setPeriodo}
          mandatory
        />
      </div>
      <p className="m-0 text-display tabular-nums">{formatNumber("currency", resumo.total)}</p>
      <p className="m-0 text-meta text-muted-foreground">
        <span className="tabular-nums">{formatCount(resumo.pedidos)}</span> pedidos nos últimos{" "}
        {periodos.find((item) => item.value === periodo[0])?.label}
      </p>
    </div>
  );
}
```

```ts title="periodos.ts"
import type { ButtonToggleItem } from "@geminexus/reactify";

export const periodos: ButtonToggleItem[] = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses", disabled: "Disponível no plano anual." },
];

/** Faturamento de cada período, em reais. */
export const faturamento: Record<string, { total: number; pedidos: number }> = {
  "7": { total: 18_420.5, pedidos: 64 },
  "30": { total: 81_937.2, pedidos: 287 },
  "90": { total: 236_110.9, pedidos: 842 },
};
```

### Exemplos

#### Alternar a visualização

Com `mandatory` e `iconOnly`, troca entre lista e cartões; cada item tem a dica com o rótulo. A `List` troca o `layout`; em cartões, `columns` dá duas colunas a partir de 640px de lista (`sm`).

```tsx title="alternar-visualizacao.tsx"
import { ButtonToggle, List, Stack, useSingleValue } from "@geminexus/reactify";
import { LayoutGridIcon, ListIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

import { entregas } from "./entregas";

const visualizacoes = [
  { value: "lista", label: "Ver em lista", icon: <ListIcon aria-hidden /> },
  { value: "cartoes", label: "Ver em cartões", icon: <LayoutGridIcon aria-hidden /> },
];

function EntregasDoDia() {
  // Um valor só no estado; o `useSingleValue` faz a ponte com a lista do grupo.
  const [visualizacao, setVisualizacao] = useState("lista");
  const selecao = useSingleValue(visualizacao, (valor) => setVisualizacao(valor ?? "lista"));
  const emCartoes = visualizacao === "cartoes";
  return (
    <Stack gap="sm" className="w-full">
      <Stack direction="horizontal" justify="between" align="center" wrap={false}>
        <p className="m-0 font-semibold">Entregas de hoje</p>
        <ButtonToggle
          label="Visualização das entregas"
          items={visualizacoes}
          {...selecao}
          mandatory
          iconOnly
        />
      </Stack>
      {/* Em cartões, a grade passa a duas colunas quando a lista tem 640px. */}
      <List
        label="Entregas de hoje"
        layout={emCartoes ? "grid" : "media"}
        columns={emCartoes ? { base: 1, sm: 2 } : undefined}
        divider="line"
        items={entregas}
        render={(entrega) => ({
          id: entrega.codigo,
          title: entrega.cliente,
          description: `${entrega.bairro} · ${entrega.janela}`,
          media: <TruckIcon aria-hidden />,
          details: <span className="tabular-nums">{entrega.volumes} volumes</span>,
        })}
      />
    </Stack>
  );
}
```

```ts title="entregas.ts"
export interface Entrega {
  codigo: string;
  cliente: string;
  bairro: string;
  janela: string;
  volumes: number;
}

export const entregas: Entrega[] = [
  { codigo: "8812", cliente: "Padaria Estrela", bairro: "Centro", janela: "9h–10h", volumes: 14 },
  {
    codigo: "8813",
    cliente: "Mercado Bom Preço",
    bairro: "Savassi",
    janela: "10h–11h",
    volumes: 32,
  },
  {
    codigo: "8814",
    cliente: "Farmácia Vida Nova",
    bairro: "Funcionários",
    janela: "11h–12h",
    volumes: 6,
  },
  { codigo: "8815", cliente: "Empório Serra", bairro: "Lourdes", janela: "14h–15h", volumes: 9 },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Entra no grupo pelo item marcado e sai dele. |
| `←` `→` | Passa de item em item, inclusive o bloqueado com motivo. |
| `Enter` `Espaço` | Marca ou desmarca o item em foco. |

- O grupo tem o papel `group` com o nome do `label`; cada item é um botão com `aria-pressed`.
- Só ícone, o `label` do item é o nome acessível e a dica; o ícone vai com `aria-hidden`.
- O item com motivo não usa `aria-disabled` (o grupo o pularia): o motivo é a descrição acessível.
- No celular, cada item tem 44px de altura (alvo de toque).

## Quando usar e quando não usar

Use para escolher entre poucas opções que mudam a tela na hora e ficam marcadas.

- Para filtros em quantidade, que quebram de linha, use o **ChipGroup**.
- Para seções de conteúdo diferentes, use as **Tabs**.
- Para uma escolha dentro de um formulário, use os campos de escolha.

## Veja também

- [ChipGroup](https://geminexus.github.io/Reactify/componentes/chip-group.md)
- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md)
- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
