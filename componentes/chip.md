# Chip

Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta.

```tsx
import { Chip } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `color` | `KitColor` | `"neutral"` | Papel: um tom do kit ou uma cor livre. Padrão: `neutral`. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Altura e espaçamento. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `size` (aceita breakpoint) | `Responsive<ChipSize>` | `"md"` | Alvo e escala do chip. `md`: o de hoje (a altura sai da densidade). `lg`: a altura do `Button` `lg` (48px no celular, 40px de `sm:` em diante), com o conteúdo centrado na linha; para chip tocado no celular. Aceita valor por breakpoint (`{ base: "lg", md: "md" }`). Padrão: `md`. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo. Decorativo: fica fora do nome acessível. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `loading` | `boolean` | — | Em andamento: o `prependIcon` gira; sem ele, gira o ícone `loading` do `KitProvider`. Parado com movimento reduzido. |
| `children` (obrigatória) | `ReactNode` | — | Rótulo do chip: texto curto, quebra em qualquer ponto sem corte. |
| `classNames` | `ClassNames<ChipPart, ChipClassState>` | — | Classes por parte (`chipParts`): `prependIcon`, `appendIcon`, `label` e `close`. A parte que não aparece não recebe classe. Cada parte aceita texto ou função do estado (`ChipClassState`): `{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }`. |
| `slotProps` | `SlotProps<ChipSlotProps>` | — | Props das subpeças do kit (`ChipSlotProps`): `tooltip`, a dica do motivo do `disabled` em texto (lado, alinhamento e classes do balão). @example <Chip onClick={filtrar} disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Brinquedos</Chip> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `ref` | `((instance: HTMLButtonElement \| null) => void \| (() => VoidOrUndefinedOnly)) \| RefObject<HTMLButtonElement \| null> \| ... 5 more ...` | — | A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). |
| `variant` | `ChipVariant` | `"tonal"` | Estilo da superfície. Padrão: `tonal`. `plain` só vale em chip clicável. |
| `href` | `string` | — | Destino; desenha o link do `linkRenderer`. |
| `selected` | `boolean` | — | Marcado (filtro ligado): `aria-pressed`, o ✓ antes do rótulo e a superfície `tonal` no `color`. `false` marca como solto (`aria-pressed="false"`). |
| `disabled` | `boolean \| string` | — | Bloqueia o chip: o botão não chama o `onClick` e o link vira um `<span role="link" aria-disabled>` sem destino. Texto não vazio é o motivo, como no `Button`: o chip segue focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Com motivo, o Chip desenha um irmão `sr-only` (a descrição) ao lado da raiz. |
| `closable` | `boolean` | — | Mostra o botão de fechar, que chama `onClose`. Padrão: `true` quando há `onClose`; `false` o esconde mesmo com `onClose`. |
| `closeLabel` | `string` | — | Nome acessível do botão de fechar. Padrão: o texto do chip junto do `chipCloseNamed` das mensagens ("Remover Pedidos atrasados"); sem texto, o `chipClose` ("Remover"). |
| `type` | `"button"` | — | Só vale com `onClick`, e sempre `button`: o chip não envia formulário. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `(event: MouseEvent<HTMLButtonElement>) => void` | Chamado no clique, com o evento; desenha um botão. |
| `onClose` | `() => void` | Chamado ao clicar no botão de fechar; quem usa remove o chip. Sozinho, já mostra o fechar. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-variant` (`"flat" | "tonal" | "outlined" | "text" | "plain" | "solo" | "stamp"`): O estilo da superfície em vigor (`variant`).
  - `data-color`: O papel em vigor (`color`): um tom do kit ou a cor livre dada.
  - `data-selected`: Marcado: o filtro ligado (`selected`).
  - `data-disabled`: Bloqueado (`disabled`).
  - `data-loading`: Em andamento (`loading`).
- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.label`
- `classNames.close`

Tipos do kit citados: [ChipClassState](https://geminexus.github.io/Reactify/api/tipos/ChipClassState.md), [ChipPart](https://geminexus.github.io/Reactify/api/tipos/ChipPart.md), [ChipSize](https://geminexus.github.io/Reactify/api/tipos/ChipSize.md), [ChipSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipSlotProps.md), [ChipVariant](https://geminexus.github.io/Reactify/api/tipos/ChipVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.prependIcon`: Ícone do início
- `classNames.appendIcon`: Ícone do fim
- `classNames.label`: Rótulo
- `classNames.close`: Botão de fechar

## Guia

### Props

#### Variante e cor

O padrão é `"tonal"`, e `stamp` é o carimbo de estado. A cor diz o papel: um tom do kit ou uma cor CSS livre, cujo contraste fica com quem a passa.

```tsx title="variantes.tsx"
import { Chip, type ChipVariant, type KitTone } from "@geminexus/reactify";

const variants: Exclude<ChipVariant, "plain">[] = ["tonal", "flat", "outlined", "text", "stamp"];
const tones: KitTone[] = ["neutral", "primary", "info", "progress", "success", "warning", "danger"];

function ChipVariants() {
  return (
    <div className="flex w-full flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          <code className="w-20 shrink-0 font-mono text-meta text-muted-foreground">{variant}</code>
          {tones.map((color) => (
            <Chip key={color} variant={variant} color={color}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  );
}
```

#### Carimbo de estado

`variant="stamp"` com `density="compact"` é o estado de um pedido: tinta tonal, fio na cor e caixa alta. O ícone repete o estado sem depender da cor, e `loading` o faz girar.

```tsx title="carimbo.tsx"
import { Chip } from "@geminexus/reactify";
import { CircleCheckIcon, CircleXIcon, ClockIcon, TruckIcon } from "lucide-react";

function OrderStamps() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip variant="stamp" color="success" density="compact" prependIcon={<CircleCheckIcon />}>
        Pago
      </Chip>
      <Chip variant="stamp" color="warning" density="compact" prependIcon={<ClockIcon />}>
        Aguardando pagamento
      </Chip>
      {/* Em andamento: o ícone gira; com movimento reduzido, fica parado. */}
      <Chip variant="stamp" color="progress" density="compact" prependIcon={<TruckIcon />} loading>
        Em separação
      </Chip>
      <Chip variant="stamp" color="danger" density="compact" prependIcon={<CircleXIcon />}>
        Cancelado
      </Chip>
    </div>
  );
}
```

#### Filtro

Com `onClick`, o chip vira botão; `selected` marca o filtro ligado com o ✓ e `aria-pressed`. Para um grupo de filtros com o estado pronto, use o `ChipGroup`.

```tsx title="filtro.tsx"
import { Chip } from "@geminexus/reactify";
import { useState } from "react";

const filters = [
  { id: "free-shipping", label: "Frete grátis" },
  { id: "pickup", label: "Retirada na loja" },
  { id: "in-stock", label: "Em estoque" },
  { id: "on-sale", label: "Em promoção" },
];

function ProductFilters() {
  const [active, setActive] = useState<string[]>(["in-stock"]);
  const toggle = (id: string) =>
    setActive((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Filtros de produtos"
    >
      {filters.map((filter) => (
        <Chip
          key={filter.id}
          variant="outlined"
          color="primary"
          selected={active.includes(filter.id)}
          onClick={() => toggle(filter.id)}
        >
          {filter.label}
        </Chip>
      ))}
    </div>
  );
}
```

#### Etiqueta removível

`onClose` mostra o botão de fechar, e quem usa tira o chip da lista. Dê a `closeLabel` o nome da etiqueta, para o leitor de tela saber qual sai.

```tsx title="etiquetas.tsx"
import { Button, Chip } from "@geminexus/reactify";
import { RotateCcwIcon, TagIcon } from "lucide-react";
import { useState } from "react";

const initialTags = ["Cozinha", "Cerâmica", "Presente", "Vai ao micro-ondas"];

function ProductTags() {
  const [tags, setTags] = useState(initialTags);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <Chip
            key={tag}
            prependIcon={<TagIcon />}
            onClose={() => setTags((current) => current.filter((item) => item !== tag))}
            closeLabel={`Remover a etiqueta ${tag}`}
          >
            {tag}
          </Chip>
        ))}
        {tags.length === 0 && (
          <span className="text-meta text-muted-foreground">Nenhuma etiqueta no produto.</span>
        )}
      </div>
      <Button
        variant="text"
        size="sm"
        prependIcon={<RotateCcwIcon aria-hidden />}
        disabled={tags.length === initialTags.length ? "Nenhuma etiqueta foi removida." : undefined}
        onClick={() => setTags(initialTags)}
      >
        Restaurar etiquetas
      </Button>
    </div>
  );
}
```

#### Link e desabilitado

Com `href`, o chip é o link do app (o `linkRenderer` do `KitProvider`). `disabled` vale só no clicável: o botão fica bloqueado e o link vira texto sem destino.

```tsx title="link-e-desabilitado.tsx"
import { Chip } from "@geminexus/reactify";
import { ReceiptTextIcon, UsersIcon } from "lucide-react";

function ChipLinks() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip href="/clientes?segmento=atacado" prependIcon={<UsersIcon />}>
        Clientes do atacado
      </Chip>
      <Chip href="/faturas?situacao=vencida" color="danger" prependIcon={<ReceiptTextIcon />}>
        3 faturas vencidas
      </Chip>
      {/* Bloqueado, o link vira texto sem destino, com `aria-disabled`. */}
      <Chip href="/faturas?situacao=estornada" disabled prependIcon={<ReceiptTextIcon />}>
        Estornadas
      </Chip>
    </div>
  );
}
```

#### Tamanho

`size="lg"` leva o chip à altura do `Button` `lg` (12 passos de espaçamento no celular, 51,2 px com a escala 1,0667 dele, acima dos 44 px de toque; 10 passos de `sm:` em diante, 40 px a partir de `md`), com o texto no meio: use no chip que se toca no celular. Aceita valor por breakpoint. A etiqueta pequena é o carimbo compacto.

```tsx title="tamanhos.tsx"
import { Chip } from "@geminexus/reactify";
import { useState } from "react";

const regions = ["Sul", "Sudeste", "Centro-Oeste", "Nordeste", "Norte"];

function Sizes() {
  const [region, setRegion] = useState("Sudeste");

  return (
    <div className="flex flex-col items-start gap-4">
      {/* `lg` tem a altura do Button `lg`: serve ao chip tocado no celular. */}
      <div className="flex flex-wrap gap-2">
        {regions.map((name) => (
          <Chip
            key={name}
            size="lg"
            variant="outlined"
            color="primary"
            selected={name === region}
            onClick={() => setRegion(name)}
          >
            {name}
          </Chip>
        ))}
      </div>
      {/* Etiqueta pequena: o carimbo compacto, em caixa alta. */}
      <Chip variant="stamp" color="neutral" density="compact">
        Ao vivo
      </Chip>
      {/* Grande no celular e do tamanho de hoje de `md:` em diante. */}
      <Chip size={{ base: "lg", md: "md" }} href="/pedidos/1042">
        Pedido 1042
      </Chip>
    </div>
  );
}
```

#### Rótulo longo

Sem espaço, o rótulo quebra e a pílula vira cantos de cartão; o texto nunca é cortado, e os ícones ficam na primeira linha.

```tsx title="texto-longo.tsx"
import { Chip } from "@geminexus/reactify";
import { TagIcon } from "lucide-react";

function LongLabel() {
  return (
    // O quadro tracejado é a largura disponível.
    <div className="flex w-full max-w-72 flex-col items-start gap-2 border border-dashed border-border p-2">
      <Chip prependIcon={<TagIcon />}>Cozinha</Chip>
      <Chip prependIcon={<TagIcon />} onClose={() => {}}>
        Conciliação dos contratos de manutenção predial de março
      </Chip>
      <Chip variant="stamp" color="danger" density="compact">
        Cancelado: devolvido pelo cliente após a conferência
      </Chip>
    </div>
  );
}
```

### Exemplos

#### Pedidos filtrados por situação

Os chips de cima filtram a lista, e o carimbo de cada pedido mostra a situação no mesmo tom do filtro. Limpar diz por que está desabilitado quando não há filtro.

```tsx title="pedidos-filtrados.tsx"
import { Button, Chip, List, useFormat } from "@geminexus/reactify";
import { CircleCheckIcon, ClockIcon, FilterXIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

type Status = "paid" | "pending" | "shipping";

const statuses = {
  paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
  pending: { label: "Aguardando pagamento", color: "warning", icon: <ClockIcon /> },
  shipping: { label: "Em transporte", color: "progress", icon: <TruckIcon /> },
} as const;

const orders: { id: string; customer: string; total: number; status: Status }[] = [
  { id: "2026-0457", customer: "Mercado Central", total: 1_345.6, status: "paid" },
  { id: "2026-0458", customer: "Padaria Trigo Fino", total: 389.9, status: "pending" },
  { id: "2026-0459", customer: "Livraria do Bairro", total: 712.4, status: "shipping" },
  { id: "2026-0460", customer: "Empório Vida Plena", total: 2_104, status: "paid" },
  { id: "2026-0461", customer: "Casa Dois Irmãos", total: 158.3, status: "pending" },
];

function FilteredOrders() {
  const { formatNumber } = useFormat();
  const [active, setActive] = useState<Status[]>([]);
  const visible = active.length ? orders.filter((order) => active.includes(order.status)) : orders;
  const toggle = (status: Status) =>
    setActive((current) =>
      current.includes(status) ? current.filter((item) => item !== status) : [...current, status],
    );
  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrar por situação"
      >
        {(Object.keys(statuses) as Status[]).map((status) => (
          <Chip
            key={status}
            variant="outlined"
            color={statuses[status].color}
            selected={active.includes(status)}
            onClick={() => toggle(status)}
          >
            {statuses[status].label}
          </Chip>
        ))}
        <Button
          variant="text"
          size="sm"
          prependIcon={<FilterXIcon aria-hidden />}
          disabled={active.length === 0 ? "Nenhum filtro aplicado." : undefined}
          onClick={() => setActive([])}
        >
          Limpar
        </Button>
      </div>
      <List
        label="Pedidos"
        divider="line"
        items={visible}
        render={(order) => ({
          id: order.id,
          title: `Pedido ${order.id}`,
          description: order.customer,
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
          status: (
            <Chip
              variant="stamp"
              density="compact"
              color={statuses[order.status].color}
              prependIcon={statuses[order.status].icon}
            >
              {statuses[order.status].label}
            </Chip>
          ),
        })}
      />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva ao chip clicável ou ao botão de fechar. |
| `Enter` `Espaço` | Liga ou desliga o filtro; no fechar, remove o chip. |

- O chip estático não é parada de Tab: só o fechar é interativo.
- O filtro anuncia ligado ou desligado pelo `aria-pressed`; o fechar se chama "Remover" (ou a `closeLabel`).
- Os ícones são decorativos e ficam fora do nome acessível.
- A raiz leva `ref` e as props nativas, e expõe `data-variant` e `data-color` (o estilo e o papel em vigor).
- No celular, a área de toque do fechar vai a 44px sem mudar o tamanho do chip.

## Quando usar e quando não usar

Use para atributos, etiquetas, filtros aplicados e o estado de um registro.

- Para um grupo de filtros, use o **ChipGroup**.
- Para uma ação de verdade (enviar, salvar), use o **Button**.
- Para contagem, use texto tabular ou a **Metric**.

## Veja também

- [ChipGroup](https://geminexus.github.io/Reactify/componentes/chip-group.md)
- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
