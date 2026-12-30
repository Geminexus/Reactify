# Badge

Selo sobre o canto de um ícone, botão ou avatar: a contagem do que espera a pessoa, ou um ponto de novidade.

```tsx
import { Badge } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | O conteúdo que recebe o selo no canto: um botão de ícone, um avatar, uma aba. Sem ele, o selo vai em linha, no fluxo do texto (ao lado de um rótulo de menu, num título). |
| `content` | `ReactNode` | — | O que o selo mostra. Número é contagem: passa pelo `max`, é formatado pelo `locale` e some no zero (salvo `showZero`). Texto ou nó ("novo", um ícone) aparece como veio. Sem `content` e sem `dot`, não há selo. |
| `max` | `number` | `99` | O teto da contagem visível: acima dele, o selo mostra "99+". Padrão: `99`. |
| `dot` | `boolean` | `false` | Só um ponto, sem texto: há novidade, sem dizer quanta. Padrão: `false`. |
| `showZero` | `boolean` | `false` | Mostra o selo com a contagem em zero. Padrão: `false` (o zero some). |
| `invisible` | `boolean` | `false` | Esconde o selo (animado), sem tirar o conteúdo. Padrão: `false`. |
| `color` | `KitColor` | `"primary"` | Um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `variant` | `"flat" \| "tonal" \| "outlined"` | `"flat"` | O estilo do selo. Padrão: `"flat"` (cheio). |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | O tamanho do selo. Padrão: `"md"`. |
| `placement` | `BadgePlacement` | `"top-end"` | O canto do conteúdo em que o selo fica. Padrão: `"top-end"`. |
| `overlap` | `BadgeOverlap` | `"rectangular"` | A forma do conteúdo: `"circular"` leva o selo para cima da borda do círculo (avatar redondo, botão de ícone redondo), em vez do canto da caixa. Padrão: `"rectangular"`. |
| `offset` | `number \| readonly [ number, number ]` | — | Ajuste fino da posição, em px: um número vale para os dois eixos, o par é `[horizontal, vertical]`. Positivo leva o selo para dentro do conteúdo; negativo, para fora. |
| `pulse` | `boolean` | `false` | Uma onda sai do selo, em laço: use só para a novidade que pede atenção agora. Parada no movimento reduzido. Padrão: `false`. |
| `label` | `string \| PluralForms` | — | O que o leitor de tela lê no lugar do texto do selo. Um texto ("Novas mensagens") ou as formas do plural da contagem (`#` vira o número exato, sem o teto do `max`). Sem ele, o texto do selo é lido como está, depois do conteúdo; o ponto (`dot`) sem `label` é só visual. @example label={{ one: "# notificação", other: "# notificações" }} |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<BadgePart>` | — | Classes por parte (`badgeParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-inline`: Sem `children`: o selo vai em linha, no fluxo.
- `classNames.indicator`
  - `data-invisible`: O selo está escondido: `invisible`, ou a contagem é zero sem `showZero`.
  - `data-dot`: O selo é um ponto (`dot`), sem texto.
  - `data-placement` (`"top-end" | "top-start" | "bottom-end" | "bottom-start"`): O canto do conteúdo em que o selo fica (`placement`).
- `classNames.content`
  - `data-pulse`: O selo pulsa (`pulse`): há novidade agora.

Tipos do kit citados: [BadgeOverlap](https://geminexus.github.io/Reactify/api/tipos/BadgeOverlap.md), [BadgePart](https://geminexus.github.io/Reactify/api/tipos/BadgePart.md), [BadgePlacement](https://geminexus.github.io/Reactify/api/tipos/BadgePlacement.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [PluralForms](https://geminexus.github.io/Reactify/api/tipos/PluralForms.md).

## Anatomia

- `className`: Raiz
- `classNames.indicator`: Casa do selo (posição e anel)
- `classNames.content`: Selo (cor e texto)

## Guia

### Props

#### Contagem, teto e zero

Número em `content` é contagem: sai formatado pelo `locale`, para no `max` (padrão `99`, "99+") e some no zero, animado; `showZero` mantém o zero à vista. Texto ou nó ("novo", um ícone) aparece como veio.

```tsx title="contagem.tsx"
import { Badge, Button, Stack } from "@geminexus/reactify";
import { MinusIcon, PackageIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

function PendingOrders() {
  const [pending, setPending] = useState(98);
  return (
    <Stack gap="lg" align="center">
      <Stack direction="horizontal" wrap gap="xl" align="center">
        <Badge content={pending} label={{ one: "# pedido pendente", other: "# pedidos pendentes" }}>
          <Button size="icon" variant="tonal" color="neutral" aria-label="Pedidos">
            <PackageIcon aria-hidden />
          </Button>
        </Badge>
        {/* `showZero` mantém o selo quando a contagem zera. */}
        <Badge content={pending} max={999} showZero color="neutral">
          <Button size="icon" variant="tonal" color="neutral" aria-label="Pedidos, sem teto de 99">
            <PackageIcon aria-hidden />
          </Button>
        </Badge>
      </Stack>
      <Stack direction="horizontal" wrap gap="sm">
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<MinusIcon aria-hidden />}
          onClick={() => setPending((current) => Math.max(0, current - 1))}
        >
          Atender um
        </Button>
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<PlusIcon aria-hidden />}
          onClick={() => setPending((current) => current + 1)}
        >
          Receber um
        </Button>
        <Button variant="text" color="neutral" onClick={() => setPending(0)}>
          Zerar
        </Button>
      </Stack>
    </Stack>
  );
}
```

#### Ponto

`dot` troca o número por um ponto: há novidade, sem dizer quanta. `pulse` solta uma onda, só para o que pede atenção agora (parada no movimento reduzido). No avatar redondo, `placement="bottom-end"` com `overlap="circular"` dá o ponto de presença.

```tsx title="ponto.tsx"
import { Avatar, Badge, Button, Stack } from "@geminexus/reactify";
import { BellIcon } from "lucide-react";

function Dots() {
  return (
    <Stack direction="horizontal" wrap gap="xl" align="center">
      <Badge dot offset={10} label="Há notificações novas">
        <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      <Badge dot pulse color="danger" label="Pedido urgente na fila">
        <Button variant="outlined" color="neutral">
          Fila de pedidos
        </Button>
      </Badge>
      <Badge dot color="success" size="lg" placement="bottom-end" overlap="circular" label="Online">
        <Avatar name="Maria da Silva" size="lg" />
      </Badge>
      <Badge
        dot
        color="neutral"
        size="lg"
        placement="bottom-end"
        overlap="circular"
        label="Offline"
      >
        <Avatar name="João Pereira" size="lg" />
      </Badge>
    </Stack>
  );
}
```

#### Cor, estilo e tamanho

`color` é um tom do kit ou uma cor CSS (padrão `"primary"`); `variant` vai do cheio (`flat`) ao `tonal` e ao `outlined`, e `size` tem três degraus. Guarde o `danger` para o que é erro ou urgência: contagem comum fica na primária ou no neutro.

```tsx title="cores.tsx"
import { Badge, Stack } from "@geminexus/reactify";

const tones = ["primary", "neutral", "success", "warning", "danger", "info"] as const;

function Colors() {
  return (
    <Stack gap="md">
      {(["flat", "tonal", "outlined"] as const).map((variant) => (
        <Stack key={variant} direction="horizontal" wrap gap="sm" align="center">
          {tones.map((color) => (
            <Badge key={color} content={12} color={color} variant={variant} />
          ))}
        </Stack>
      ))}
      <Stack direction="horizontal" wrap gap="sm" align="center">
        <Badge content={7} size="sm" />
        <Badge content={7} size="md" />
        <Badge content={7} size="lg" />
        <Badge content="novo" color="success" variant="tonal" size="lg" />
      </Stack>
    </Stack>
  );
}
```

#### Posição

`placement` escolhe o canto. `overlap="circular"` leva o selo para cima da borda de um conteúdo redondo, em vez do canto da caixa; `offset` (px, ou `[horizontal, vertical]`) faz o ajuste fino: positivo entra no conteúdo, negativo sai (num botão de ícone sem moldura, `offset={6}` aproxima o selo do ícone). O selo de um dígito fica centrado no canto; o mais largo cresce para dentro, sem invadir o vizinho.

```tsx title="posicao.tsx"
import { Avatar, Badge, Stack } from "@geminexus/reactify";

const placements = ["top-start", "top-end", "bottom-start", "bottom-end"] as const;

function Placements() {
  return (
    <Stack gap="lg">
      <Stack direction="horizontal" wrap gap="xl" align="center">
        {placements.map((placement) => (
          <Badge key={placement} content={4} placement={placement}>
            <Avatar name="Loja Centro" rounded="md" size="lg" />
          </Badge>
        ))}
      </Stack>
      {/* No círculo, `overlap="circular"` leva o selo para cima da borda. */}
      <Stack direction="horizontal" wrap gap="xl" align="center">
        {placements.map((placement) => (
          <Badge key={placement} content={4} placement={placement} overlap="circular">
            <Avatar name="Ana Paula Ferreira" size="lg" />
          </Badge>
        ))}
      </Stack>
    </Stack>
  );
}
```

### Exemplos

#### Ações da barra do app

O selo envolve o botão e não muda o clique nele. O `label` com as formas do plural dá ao leitor de tela a contagem exata, com a unidade (mesmo acima do teto).

```tsx title="barra-do-app.tsx"
import { Badge, Button, Stack } from "@geminexus/reactify";
import { BellIcon, InboxIcon, ShoppingCartIcon } from "lucide-react";

function AppBarActions() {
  return (
    <Stack direction="horizontal" wrap gap="md" align="center">
      <Badge
        content={3}
        offset={6}
        label={{ one: "# notificação nova", other: "# notificações novas" }}
      >
        <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      <Badge
        content={128}
        offset={6}
        label={{ one: "# mensagem não lida", other: "# mensagens não lidas" }}
      >
        <Button size="icon" variant="text" color="neutral" aria-label="Caixa de entrada">
          <InboxIcon aria-hidden />
        </Button>
      </Badge>
      <Badge
        content={2}
        color="neutral"
        label={{ one: "# item no carrinho", other: "# itens no carrinho" }}
      >
        <Button variant="outlined" color="neutral" prependIcon={<ShoppingCartIcon aria-hidden />}>
          Carrinho
        </Button>
      </Badge>
    </Stack>
  );
}
```

#### Em linha

Sem `children`, o selo entra no fluxo: ao lado de um título, na ponta de uma linha de lista. Com a contagem em zero, a linha fica sem selo.

```tsx title="em-linha.tsx"
import { Badge, Card, ListItem } from "@geminexus/reactify";
import { ClipboardListIcon, PackageIcon, UndoIcon } from "lucide-react";

const queues = [
  {
    id: "separar",
    title: "A separar",
    description: "Pagamento aprovado",
    icon: PackageIcon,
    count: 12,
  },
  {
    id: "conferir",
    title: "A conferir",
    description: "Separados hoje",
    icon: ClipboardListIcon,
    count: 3,
  },
  {
    id: "devolucoes",
    title: "Devoluções",
    description: "Aguardando a coleta",
    icon: UndoIcon,
    count: 0,
  },
];

function InlineBadges() {
  return (
    <Card
      // Sem `children`, o selo vai em linha: ao lado do título e na ponta da linha.
      title={
        <>
          Filas do estoque <Badge content="novo" color="success" variant="tonal" />
        </>
      }
      className="w-full max-w-md"
    >
      <ul aria-label="Filas do estoque" className="m-0 flex list-none flex-col p-0">
        {queues.map((queue) => (
          <li key={queue.id}>
            <ListItem
              title={queue.title}
              description={queue.description}
              media={<queue.icon aria-hidden />}
              meta={
                <Badge
                  content={queue.count}
                  color="neutral"
                  label={{ one: "# pedido", other: "# pedidos" }}
                />
              }
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

## Acessibilidade

- Sem `label`, o texto do selo é lido como está, logo depois do conteúdo. Com `label`, o leitor de tela ouve só o rótulo: um texto, ou as formas do plural da contagem (`#` vira o número exato, sem o teto do `max`).
- O ponto (`dot`) sem `label` é só visual: dê o `label` ("Há notificações novas") quando a novidade não está dita em outro lugar.
- O selo fica fora do nome do botão que ele envolve. Para a contagem entrar no nome, escreva-a no `aria-label` do botão e deixe o selo sem `label`.
- A troca da contagem não é anunciada sozinha: para avisar de uma mudança, use o `toast` ou o `useAnnounce`.
- Escondido (zero ou `invisible`), o selo sai também da leitura.

## Quando usar e quando não usar

Use para marcar, sobre um ícone, botão ou avatar, quanto espera a pessoa (notificações, itens no carrinho, pendências) ou que há novidade.

- Para um rótulo em linha com mais peso (situação, filtro, etiqueta), use o **Chip**.
- Para o estado de algo com o texto ao lado, use o **StatusDot**.
- A navegação (`Nav`, `BottomNav`) e as **Tabs** já desenham a contagem de cada item (`badge`, `count`): não envolva o item num `Badge`.

## Veja também

- [Chip](https://geminexus.github.io/Reactify/componentes/chip.md)
- [StatusDot](https://geminexus.github.io/Reactify/componentes/status-dot.md)
- [Avatar](https://geminexus.github.io/Reactify/componentes/avatar.md)
- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md)
